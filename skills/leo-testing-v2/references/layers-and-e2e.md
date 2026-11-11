# Playwright suites, spec organization, locator gotchas

Which layer covers a behavior: `SKILL.md` → Layers (the only home of those rules).

## Remaining fe-common component tests
- Component tests exist only for design-system primitives in `packages/fe-common`. They use accessible-name queries (Testing Library), so they survive DOM-shape drift.
- "Integration tests" in the frontend means the Playwright UI suite, never a vitest suite.

## Suite tiers
- **UI suite**: everything external mocked (API, auth, analytics, flag provider). Hermetic, deterministic, fast.
- **Analytics suite**: real analytics provider (intercept the track endpoint, verify payloads); APIs still mocked.
- **Live suite**: real backend on a personal stage, real signed-in user, nothing mocked, serial, no retries, own global setup that signs in once and reuses `storageState`. One read path, one write path. Assert invariants; a write spec cleans up in `finally`. Keep response-schema validation on (no test-only flag that bypasses the validated fetch).
- A spec in the UI suite must not touch real providers or backends. When one needs to: move it to a sibling folder named after the provider class, add a Playwright config for it, add a package script, document the split.
- Shared fixtures sit beside every suite (no cross-folder reach-in); suite-specific fixtures sit next to their specs. Before deleting a shared page object as orphaned, grep every suite.

## Spec organization
- **`ui-ux/` holds UX behavior checks** (scroll restore, sticky headers, prefetch, caching, view counts) beside `ui/`; `ui/` is for user goals only.
- Top-level `describe` = the goal; nested describes = scenarios (entry point, data state, branch); edge cases in a sibling `describe("<goal> · edge cases")`.
- Access/redirect guards live in the goal they guard; a section's autosave payloads live in that section's goal file.
- **Form-thoroughness tests are a sibling top-level `describe`** (`"<Section> · form (thorough)"`) with its own `beforeEach`, not nested in the flow describe. Grouping by field within it is fine.
- Use the mock helper's delay option for in-flight states.
- **No `waitForTimeout` in `e2e/ui`** (a Biome rule bans it). Use web-first assertions, `expect.poll`, or `mockApi` `holdUntil`/`createGate` to hold and release a pending state; `networkidle` only to prove a request never fires.
- **Assert a dispatched command with one idiom:** `expectCommandDispatched(captured, name, data, { exact? })`, built on `expect.poll`. Never `toPass` for payloads.
- **Flake control:** one retry on CI with trace on first retry; a test that needs it is fixed or deleted (`SKILL.md` → Flaky tests). Every `test.skip`/`test.fixme` carries a one-line reason or ticket id.
- `ui/` mocks every API, one user goal per spec named verb-noun; `live/` is a thin real-backend read plus write path. Anything provable with a fixture belongs in `ui/`. Destructive flows use `confirmDestructive(scope, buttonName)` in page objects.

## Locator gotchas
- **Custom inputs not `<label htmlFor>`-associated** (some money/number fields): `getByLabel` fails though the label renders. In Playwright scope to the dialog and use `getByRole("textbox")`. Assert a machine-readable value (`data-numeric-value`), never the formatted display string.
- **Switch accessible name** may come from one side's label only (`aria-labelledby`); query `getByRole("switch", { name: <that label> })`.
- **Add/edit overlays with two buttons whose names share a substring** ("Add" and "Save and add another"): pass `exact: true` or hit a strict-mode violation.
- **Contained checkbox/radio tiles where the inner `<input>` has `pointer-events: none`**: act on the role element (`tile.getByRole("checkbox").check()`), never the input, or the action hangs until the actionability timeout. For a hidden radio's checked state, query `[role="radio"]` and assert `data-state="checked"`; `getByRole` skips hidden elements.
- **Sheet/dialog titles gated on viewport**: at a small viewport, assert `getByRole("dialog")` plus a field label. A header rendered at every viewport (e.g. when `onBack` is passed) makes the title queryable.
- **Changing callout/info copy**: grep both the message key and the literal string across tests and specs; some assert by key (survives a key-preserving change), some by hardcoded literal (breaks on any change). Removing a callout also breaks tests asserting it renders.
- **Reveal-on-scroll content in fe-common CT** (mounts at `opacity: 0`, animates in on `IntersectionObserver`): the observer often never fires, so `toBeVisible()` fails on correct content. Assert DOM presence (`expect(await screen.findByText(...)).toBeInTheDocument()`). A value split across sibling text nodes in one element still matches `getByText` on the concatenated text; assert the exact short string to avoid matching similar text.
- **Playwright locators are user-facing first:** `getByRole` with a name, `getByLabel`, `getByText`, rows via `getByRole("row", { name })`. No CSS or positional `.nth()/.first()/.last()` unless the list repeats by design; add an `aria-label`/`data-testid` in app code only when no accessible name exists.
