# Test layers, Playwright specs, locator gotchas

## Layer gate (review and authoring)
- **One layer per behavior.** Assert each behavior at exactly one layer, the cheapest that can fail for that reason: static (tsc, Biome) before unit (vitest) before UI (Playwright). Never repeat the same assertion at two layers.
- **Component tests (CT: vitest browser mode over Storybook stories) are being retired from CI. Do not add new CT.** New behavior goes in a unit test or a Playwright UI spec; the one exception is a design-system primitive in `packages/fe-common` with no page to test through. The rules below apply to the CT that remains.
- **In any new UI test, do not assert geometry** (layout, sizes, `getBoundingClientRect`, `getComputedStyle`) **and do not assert callback spies** (`toHaveBeenCalledWith` and similar); assert the visible result.
- **A test that fails intermittently leaves the gating suite.** Quarantine it, give it an owner and a deadline, and fix or delete it. Retries are a CI signal (one, with a trace), never a fix: a test that needs them is quarantined.
- **Routed page, routed-flow step, or section of a routed page**: Playwright UI suite covers per-data-state rendering, gating, navigation, payloads. Its component test keeps only validation gates (error / `aria-invalid` / submit blocked on invalid input) and states the routed app cannot reach (redirect-unreachable prop combos, pre-hydration frames, tracking-callback contracts).
- **Below page level** (fields, pickers, overlays, sheets, tables): a unit test on extracted logic, or a UI spec through the page that renders it; existing component tests are not extended. A Playwright assertion on single-component behavior is a smell; push the logic down into a unit test.
- Component tests use accessible-name queries (Testing Library), so they survive DOM-shape drift that breaks xpath/CSS locators.
- "Integration tests" in the frontend means the UI Playwright suite, never a vitest suite.
- **Never spend e2e on what a lower layer proves**: no sweep over many routes, validation matrices, hover/prefetch or pixel checks, "page loads" smokes or copies of another spec; one journey per spec, grouped by user journey, not by area.

## Suite tiers
- **UI suite**: everything external mocked (API, auth, analytics, flag provider). Hermetic, deterministic, fast.
- **Analytics suite**: real analytics provider (intercept the track endpoint, verify payloads); APIs still mocked.
- **Live suite**: real backend on a personal stage, real signed-in user, nothing mocked, serial, no retries, own global setup that signs in once and reuses `storageState`. One read path, one write path. Assert invariants; a write spec cleans up in `finally`. Keep response-schema validation on (no test-only flag that bypasses the validated fetch).
- A spec in the UI suite must not touch real providers or backends. When one needs to: move it to a sibling folder named after the provider class, add a Playwright config for it, add a package script, document the split.
- Shared fixtures sit beside every suite (no cross-folder reach-in); suite-specific fixtures sit next to their specs. Before deleting a shared page object as orphaned, grep every suite.
- **Place every e2e spec in a tier and keep the pyramid thin**: critical (auth, purchase, core saves, app boot) is `core/<journey>/*.t0.spec.ts`, other journeys `core/`, edge cases and UX/routing behavior `extra/`. Classify per test, not per file: core holds the happy path of every user goal (each kind of a thing is its own goal), and the edge cases and UX around a goal go to `extra/`, so a mixed file is split. Layout and geometry `cosmetic/`. Only core earns e2e; the rest belongs to unit, component or visual tests (Fowler, Google 80/15/5), and the audit scored cosmetic and edge specs 4.1 and 6.4 against 7.4 to 8.0.

## Spec organization
- Top-level `describe` = the goal; nested describes = scenarios (entry point, data state, branch); edge cases in a sibling `describe("<goal> · edge cases")`.
- Access/redirect guards live in the goal they guard; a section's autosave payloads live in that section's goal file.
- **Form-thoroughness tests are a sibling top-level `describe`** (`"<Section> · form (thorough)"`) with its own `beforeEach`, not nested in the flow describe. Grouping by field within it is fine.
- Use the mock helper's delay option for in-flight states.
- **No `waitForTimeout` in `e2e/ui`** (a Biome rule bans it). Use web-first assertions, `expect.poll`, or `mockApi` `holdUntil`/`createGate` to hold and release a pending state; `networkidle` only to prove a request never fires.
- **Assert a dispatched command with one idiom:** `expectCommandDispatched(captured, name, data, { exact? })`, built on `expect.poll`. Never `toPass` for payloads.
- **Flake control:** one retry on CI with trace on first retry. Every `test.skip`/`test.fixme` carries a one-line reason or ticket id.
- **Pyramid:** `ui/` mocks every API, one user goal per spec named verb-noun; `live/` is a thin real-backend read plus write path. Anything provable with a fixture belongs in `ui/`. Destructive flows use `confirmDestructive(scope, buttonName)` in page objects.
- **A stub never decides the outcome**: no catch-all route answering anything, no asserting mock data back (mock-echo), no `waitForTimeout` as sync, no skipped body; fixtures are typed from the real read model, so a pass means the app worked.
- **Write `e2e/ui` specs as behavior (BDD)**: the goal is the `describe`, each test a scenario titled as the user-visible behavior ("a user with no budget adds a first income and sees it as a row") with arrange, act, assert in that order, so the spec reads as the requirement and a failure names the broken behavior.

## Locator gotchas
- **Custom inputs not `<label htmlFor>`-associated** (some money/number fields): `getByLabel` fails though the label renders. Locate by id in component tests; in Playwright scope to the dialog and use `getByRole("textbox")`. Assert a machine-readable value (`data-numeric-value`), never the formatted display string.
- **Switch accessible name** may come from one side's label only (`aria-labelledby`); query `getByRole("switch", { name: <that label> })`.
- **Add/edit overlays with two buttons whose names share a substring** ("Add" and "Save and add another"): pass `exact: true` or hit a strict-mode violation.
- **Contained checkbox/radio tiles where the inner `<input>` has `pointer-events: none`**: act on the role element (`tile.getByRole("checkbox").check()`), never the input, or the action hangs until the actionability timeout. For a hidden radio's checked state, query `[role="radio"]` and assert `data-state="checked"`; `getByRole` skips hidden elements.
- **Sheet/dialog titles gated on viewport**: component tests run at a small viewport, so assert `getByRole("dialog")` plus a field label. A header rendered at every viewport (e.g. when `onBack` is passed) makes the title queryable.
- **Changing callout/info copy**: grep both the message key and the literal string across component tests; some assert by key (survives a key-preserving change), some by hardcoded literal (breaks on any change). Removing a callout also breaks tests asserting it renders.
- **Reveal-on-scroll content in browser-mode CT** (mounts at `opacity: 0`, animates in on `IntersectionObserver`): the observer often never fires, so `toBeVisible()` fails on correct content. Assert DOM presence (`expect(await screen.findByText(...)).toBeInTheDocument()`). A value split across sibling text nodes in one element still matches `getByText` on the concatenated text; assert the exact short string to avoid matching similar text.
- **Playwright locators are user-facing first:** `getByRole` with a name, `getByLabel`, `getByText`, rows via `getByRole("row", { name })`. No CSS or positional `.nth()/.first()/.last()` unless the list repeats by design; add an `aria-label`/`data-testid` in app code only when no accessible name exists, and never a visible label or other visible UI just for a test (use `aria-label`).

## Writing a 10/10 UI test
A test scores 0-2 on each of five criteria; every point below is one you give up.
- **Assert what the user sees, after the result lands.** Make the mocked read change once the command is sent, then assert the row, figure, heading or dialog the page shows. A payload check is a second assertion, never the only one; never assert a bare spy or an absence.
- **Drive one user goal from its entry point to its visible outcome.** One goal per test, titled as behaviour (Given/When/Then); variants, validation and navigation around it go to `extra/`.
- **Mock every external call and nothing the user does.** API, auth, analytics and flags are mocked; the page, router and components stay real.
- **Locate like a user: role, label, accessible name.** Use glossary or message copy, never retyped text or regex copy; no `.first()`, `.last()` or `nth` (name the element), no CSS class, geometry or test id where a role works; add an accessible name in app code when none exists.
- **Wait on the result, not on time.** Use auto-waiting `expect`s; no `waitForTimeout`, no `expect.poll` over a recorder, no `toPass`; a non-default timeout carries a one-line why.
- **Keep the layer honest.** Geometry, spies and sweeps belong to `cosmetic/` or a lower layer; a payload that is the contract (a call leaving the system) can stay, with the visible result asserted too.
- **Share set-up, not state.** Put selectors and multi-step actions in page objects that expose named locators, and stateful mock logic in a fixture used by every test that needs it.
- **Tracking (analytics-event) specs score on the contract, not a visible result**: one product requirement per test, titled as the question asked; trigger it by a real user action; assert the event in full (exact name and property values, once after a flush, no PII); wait with `waitForRequest` plus a flush, never a sleep or a poll. Shared fixture, role locators and mocks still apply.
