# Playwright suites, spec organization, locator gotchas

Which layer covers a behavior, flaky-test policy and how specs get run: `SKILL.md` (Layers, Flaky tests, E2E runs; the only home of those rules).

## Remaining component tests
- Component tests (CT) exist only for design-system primitives in the shared UI package, plus legacy ones awaiting retirement (not extended). On a routed page, a routed-flow step or a section of a routed page, a legacy component test keeps only validation gates (error / `aria-invalid` / submit blocked on invalid input) and states the routed app cannot reach (redirect-unreachable prop combos, pre-hydration frames, tracking-callback contracts); the Playwright UI suite covers per-data-state rendering, gating, navigation and payloads.
- Component tests use accessible-name queries (Testing Library), so they survive DOM-shape drift that breaks xpath/CSS locators.
- "Integration tests" in the frontend means the UI Playwright suite, never a vitest suite.

## Suite tiers
- **UI suite**: everything external mocked (API, auth, analytics, flag provider). Hermetic, deterministic, fast.
- **Analytics suite**: real analytics provider (intercept the track endpoint, verify payloads); APIs still mocked.
- **Live suite**: real backend on a personal stage, real signed-in user, nothing mocked, serial, no retries, own global setup that signs in once and reuses `storageState`. One read path, one write path. Assert invariants; a write spec cleans up in `finally`. Keep response-schema validation on (no test-only flag that bypasses the validated fetch).
- A spec in the UI suite must not touch real providers or backends. When one needs to: move it to a sibling folder named after the provider class, add a Playwright config for it, add a package script, document the split.
- Shared fixtures sit beside every suite (no cross-folder reach-in); suite-specific fixtures sit next to their specs. Before deleting a shared page object as orphaned, grep every suite.
- **Place every e2e spec in a tier and keep the pyramid thin**: critical (auth, purchase, core saves, app boot) is `<journey>/core/*.t0.spec.ts`, other journeys `<journey>/core/`, edge cases and UX/routing behavior `<journey>/extra/`. Classify per test, not per file: core holds the happy path of every user goal (each kind of a thing is its own goal), and the edge cases and UX around a goal go to `extra/`, so a mixed file is split. Layout and geometry `cosmetic/`. The long-term target is that only core earns e2e and the rest moves to unit, component or visual tests (Fowler, Google 80/15/5), and the audit scored cosmetic and edge specs 4.1 and 6.4 against 7.4 to 8.0.

## Spec organization
- Top-level `describe` = the goal; nested describes = scenarios (entry point, data state, branch); edge cases in a sibling `describe("<goal> · edge cases")`.
- Access/redirect guards live in the goal they guard; a section's autosave payloads live in that section's goal file.
- **Form-thoroughness tests are a sibling top-level `describe`** (`"<Section> · form (thorough)"`) with its own `beforeEach`, not nested in the flow describe. Grouping by field within it is fine.
- Use the mock helper's delay option for in-flight states.
- **No `waitForTimeout` in the UI spec folder** (`E2E values` key) (a Biome rule bans it). Use web-first assertions or `mockApi` `holdUntil`/`createGate` to hold and release a pending state; `networkidle` only to prove a request never fires.
- **Assert a dispatched command with one idiom:** `expectCommandDispatched(captured, name, data, { exact? })`, built on `expect.poll`. Never `toPass` for payloads.
- **Flake control:** one retry on CI with trace on first retry; a test that needs it is fixed or deleted (`SKILL.md` -> Flaky tests). Every `test.skip`/`test.fixme` carries a one-line reason or ticket id.
- **Pyramid:** `ui/` mocks every API, one user goal per spec named verb-noun; `live/` is a thin real-backend read plus write path. Anything provable with a fixture belongs in `ui/`. Destructive flows use `confirmDestructive(scope, buttonName)` in page objects.
- **A stub never decides the outcome**: no catch-all route answering anything, no asserting mock data back (mock-echo), no `waitForTimeout` as sync, no skipped body; fixtures are typed from the real read model, so a pass means the app worked.
- **Write UI specs as behavior (BDD)**: the goal is the `describe`, each test a scenario titled as the user-visible behavior ("a user with no budget adds a first income and sees it as a row") with arrange, act, assert in that order, so the spec reads as the requirement and a failure names the broken behavior.

## Locator gotchas
- **Custom inputs not `<label htmlFor>`-associated** (some money/number fields): `getByLabel` fails though the label renders. In Playwright scope to the dialog and use `getByRole("textbox")`. Assert a machine-readable value (`data-numeric-value`), never the formatted display string.
- **Switch accessible name** may come from one side's label only (`aria-labelledby`); query `getByRole("switch", { name: <that label> })`.
- **Add/edit overlays with two buttons whose names share a substring** ("Add" and "Save and add another"): pass `exact: true` or hit a strict-mode violation.
- **Contained checkbox/radio tiles where the inner `<input>` has `pointer-events: none`**: act on the role element (`tile.getByRole("checkbox").check()`), never the input, or the action hangs until the actionability timeout. For a hidden radio's checked state, query `[role="radio"]` and assert `data-state="checked"`; `getByRole` skips hidden elements.
- **Sheet/dialog titles gated on viewport**: at a small viewport, so assert `getByRole("dialog")` plus a field label. A header rendered at every viewport (e.g. when `onBack` is passed) makes the title queryable.
- **Changing callout/info copy**: grep both the message key and the literal string across tests and specs; some assert by key (survives a key-preserving change), some by hardcoded literal (breaks on any change). Removing a callout also breaks tests asserting it renders.
- **Reveal-on-scroll content in shared-package CT** (mounts at `opacity: 0`, animates in on `IntersectionObserver`): the observer often never fires, so `toBeVisible()` fails on correct content. Assert DOM presence (`expect(await screen.findByText(...)).toBeInTheDocument()`). A value split across sibling text nodes in one element still matches `getByText` on the concatenated text; assert the exact short string to avoid matching similar text.
- **Playwright locators are user-facing first:** `getByRole` with a name, `getByLabel`, `getByText`, rows via `getByRole("row", { name })`. No CSS or positional `.nth()/.first()/.last()` unless the list repeats by design; add an `aria-label`/`data-testid` in app code only when no accessible name exists, and never a visible label or other visible UI just for a test (use `aria-label`).

## Planning and scoring e2e: core, extra, other
Every e2e test is planned in one class and scored 0-10 by the rubric below (the "E2E spec audit" method). The plan names each test, its class and its target score before any spec is written.
- **Classes.** **core**: exactly one test per user goal, its happy path to a visible outcome (critical goals carry `.t0`/`@critical`). **extra**: the variants, edge cases, validation, error and in-flight states and UX or routing around a goal. **other**: `cosmetic` (layout, geometry, focus, skeleton), `analytics` (tracking contract), `to-unit` (logic that belongs in a vitest test), `to-component` (single-component behavior), `harness`. A test that is really `to-unit` or `to-component` is extracted and tested there, not written as e2e.
- **Score = five criteria, 0-2 each:** C1 the outcome is seen on screen after the result lands (not an href, URL, attribute, absence or a bare payload); C2 one claim per test, the goal's journey value; C3 hermetic (every external call mocked, a stub never decides the outcome); C4 deterministic (role and accessible name from the glossary, `exact`, no `.first()`/`nth`/regex/CSS, no ad-hoc poll or `toPass` (`expectCommandDispatched` is the allowed one), every non-default timeout has a WHY); C5 right layer (no geometry, spies or logic that a lower layer owns). Bands: 9-10 high confidence, 7-8 good, 5-6 moderate, under 5 low.
- **Targets.** Core must reach 10/10: split a core test until every assertion serves its one claim, and move the extra claims (request counts, absences, attributes) into extra tests. Extra aims as high as its importance justifies: a money, auth or data-loss path aims for 10, a rare edge case may accept 8-9 rather than contort the test; a below-7 extra test is rewritten, moved to its lower layer or deleted. Other is scored on its own contract (cosmetic C5, analytics on the event contract).
- **Scoring is by reading** the test and the page objects and fixtures it calls. A script may count anti-pattern sites as evidence, never sets the score.

## Writing a 10/10 UI test
A test scores 0-2 on each of five criteria; every point below is one you give up.
- **Assert what the user sees, after the result lands.** Make the mocked read change once the command is sent, then assert the row, figure, heading or dialog the page shows. A payload check is a second assertion, never the only one; never assert a bare spy or an absence.
- **Drive one user goal from its entry point to its visible outcome.** One goal per test, titled as behaviour (Given/When/Then); variants, validation and navigation around it go to `extra/`.
- **Mock every external call and nothing the user does.** API, auth, analytics and flags are mocked; the page, router and components stay real.
- **Locate like a user: role, label, accessible name.** Use glossary or message copy, never retyped text or regex copy; no `.first()`, `.last()` or `nth` (name the element), no CSS class, geometry or test id where a role works; add an accessible name in app code when none exists.
- **Wait on the result, not on time.** Use auto-waiting `expect`s; no `waitForTimeout`, no ad-hoc `expect.poll` over a recorder (the poll inside `expectCommandDispatched` is the one allowed), no `toPass`; a non-default timeout carries a one-line why.
- **Keep the layer honest.** Geometry, spies and sweeps belong to `cosmetic/` or a lower layer; a payload that is the contract (a call leaving the system) can stay, with the visible result asserted too.
- **Share set-up, not state.** Put selectors and multi-step actions in page objects that expose named locators, and stateful mock logic in a fixture used by every test that needs it.
- **Tracking (analytics-event) specs score on the contract, not a visible result**: one product requirement per test, titled as the question asked; trigger it by a real user action; assert the event in full (exact name and property values, once after a flush, no PII); wait with `waitForRequest` plus a flush, never a sleep or a poll. Shared fixture, role locators and mocks still apply.
