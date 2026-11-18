---
name: leo-testing
description: Use when writing, reviewing or restructuring tests: vitest unit tests, vitest browser-mode component tests over Storybook stories (being retired), Playwright UI/e2e specs, spies and mocks, or choosing which test layer covers a behavior. Leo's result-over-interaction assertion style and layer rules.
---

# Testing conventions

Layers, spec organization, locators: `references/layers-and-e2e.md`. False greens, required-field e2e fallout, test invocation and harness traps: `references/test-traps.md`.

## Assertions
- **Assert results, not interactions in UI tests**: a UI test (components, pages, stories, Playwright) asserts the visible result, never a callback spy. Outside the UI (units, backend, packages) `toHaveBeenCalledWith` is fine when it makes sense: the call IS the contract (a payload leaving the system to a third party, assert the wire shape), a collaborator call whose arguments are the behavior, or the absence of a call is the behavior (`not.toHaveBeenCalled()` proving a guard held, e.g. no double charge). Prefer a result assertion (returned value, persisted state, a recording fake) when one exists naturally, but do not contort a test to avoid a spy that says it best. The `leo-no-called-with-assertion` rule is meant to run on UI tests only: scope it to the UI test globs in the consumer's lint config; it still exempts spies on boundary names (Slack, Stripe, Mixpanel, ActiveCampaign, Airtable, Flanks, Intercom, Helix, Spoki, SQS, DynamoDB, Redis, Sentry, scheduler, notifier, fetch, publish) by name.
- **Judge each `expect`, not the file.** One file may legitimately hold a wire-payload assertion next to internal ones.
- **Never spy on observability** (`captureException`, `captureMessage`, `logSpy`, `consoleSpy`), not even with `.not.toHaveBeenCalled()`. Inject a `Logger` port, pass a `RecordingLogger`, assert on its `entries`.
- **Don't test a library.** If the assertion holds only when a third-party package behaves as documented, you are testing the vendor. Extract the logic of your own (unit conversion, attribute mapping, guard) into a pure function and test that.
- **No silent-pass guards.** `if (await loc.isVisible().catch(() => false)) {...}` defeats the test; use `await expect(loc).toBeVisible()` and fail loudly.
- **Copy assertions come verbatim from the message/glossary source**, never retyped.
- **A non-default timeout carries a one-line comment with the WHY** (cold build, mutation + refetch chain).

## Mocks and seams
- **Don't `vi.mock` your own modules.** A shared module registry (`isolate: false`) leaks the first registered mock into every later file. Render with the real Provider holding a fake value, stub `fetch`, or use a filtering fake repository.
- **No `as unknown as` test doubles.** A cast hides signature drift until runtime; make the fake `implements` the interface (advice, not a source rule).
- **Inject SDKs as ports; never swap them with a vitest `alias` or a `test-stubs/` module.** Only one adapter imports the vendor SDK.
- **Repository tests hand the repo a fake client** (`fakeDocumentClient({ query, put })`) instead of `vi.mock`ing the cloud SDK.
- **Reach a browser API through a seam, then test in Node.** Logic touching IndexedDB or storage takes the store as a parameter (`createStorage(store)`); test it with an in-memory store, not in a browser.
- **No runtime `USE_MOCK_DATA` toggle in a hook.** Mocking belongs to the network layer (Playwright route mocks, MSW for Storybook/dev).
- **Share stateful mock logic, never copy it.** Extract the handler's state machine into a pure `*.state.ts` consumed by both the MSW handler and the Playwright route fixture.
- **Write unit tests to pass under `isolate: true` and never load an external library: the code takes it as an injected port and the test passes a seam.** A fresh registry per file makes every real SDK import cost 0.2–0.8 s (AWS, Sentry, zod parse trees), and a `vi.mock` of it hides the missing seam.

## Don't test wiring
- **Never unit-test a file whose imports reach the DI container**: lambda/handler entry points, webhook routes, `main` exports, and "extracted for testability" helpers in the same file. It is parse, dispatch, log. Importing it loads the whole app graph. Extract real logic into a command/query handler taking its deps as parameters and test that. If asked to test a handler-shaped file, push back and ask which underlying domain function to test.

## Suite hygiene
- **Leak check before trusting a green suite:** `vitest run --maxWorkers=1 --sequence.shuffle.files --sequence.seed=<n>` over ~20 seeds. A multi-worker shuffle spreads files across workers and hides cross-file leaks.
- **Node and browser-mode vitest configs split by filename** (`*.ct.test.tsx` browser, everything else Node); the browser config `include`s only `*.ct.test.tsx` and the Node config must `exclude` them, or the Node run fails on a missing `document`.
- **Browser-mode projects keep `optimizeDeps: { force: true }`**: CI restores a stale `node_modules/.vite` and a stale prebundle reloads the iframe mid-run. Component-test files that mutate page globals get an `*.ct.isolated.test.tsx` escape hatch, which slows CI, so use sparingly.
- **Browser-mode CT needs the real CSS pipeline** (e.g. the Tailwind plugin) or layout assertions pass against unstyled DOM.
- **A shared vitest config at repo root must be in the task runner's cache inputs** (turbo `globalDependencies`), or remote cache replays results from the old config.
- **Run only the surface you touched at the end of frontend work.** `pnpm -C apps/web e2e:ui --only-changed=origin/staging` plus the specs that visit the changed route; `--list` first, max 10 specs (never above 15), `--workers=1 --retries=0`, ui-chromium, never the full suite (CI runs it). Over the cap, keep `@critical` and the specs named after the feature; report what ran and what was skipped. Run Playwright as few times as possible: finish all edits first, run each touched spec once at the end, and fix all reds in one pass, since every wait costs the user time. Run through the e2e context of each touched journey (`turbo run e2e:ctx:<name>`) instead of passing spec file lists, so the task runner picks and caches the right specs. Cap workers only against the dev server, which is what overloads the machine: against a built artifact run with no worker limit, and when only tests changed, build once and run the tests against that build.
- **PR checks run unit tests on the fast shared registry (`isolate: false`, one turbo package at a time); `--isolate` runs on demand through the `ops-units-isolated.yml` workflow.** A leaked mock already fails in shared mode, while a fresh registry per file finds order-dependent tests and import-cost regressions before they can block a release.

## Layers (summary)
- **One layer per behavior.** Assert each behavior at exactly one layer, the cheapest that can fail for that reason: static (tsc, Biome) before unit (vitest) before UI (Playwright). Never repeat the same assertion at two layers.
- **Component tests (CT: vitest browser mode over Storybook stories) are being retired from CI. Do not add new CT.** Test new behavior as a unit test (extract the logic) or a Playwright UI spec. The one exception is a design-system primitive in `packages/fe-common` with no page to test through.
- **In any new UI test, do not assert geometry** (layout, sizes, `getBoundingClientRect`, `getComputedStyle`) **and do not assert callback spies** (`toHaveBeenCalledWith` and similar); assert the visible result.
- **A test that fails intermittently leaves the gating suite.** Quarantine it, give it an owner and a deadline, and fix or delete it. Retries are a CI signal (one, with a trace), never a fix: a test that needs them is quarantined.
- **Decide by what is rendered, not by what is asserted.** A routed page, a step of a routed flow, or a section of a routed page is tested in the Playwright UI suite. Below page level (fields, pickers, overlays, sheets, tables) the behavior goes in a unit test or a UI spec; existing co-located component tests (`*.ct.test.tsx` over `composeStories`) stay until retired but are not extended.
- **A user goal belongs in the UI suite at any level.** Fill a form and assert the submitted payload: that is a goal, even inside an overlay. An existing overlay component test keeps validation gates, prefill and dirtiness, and stops at the enabled submit.
- **Story `play` functions only drive a story into a UI state; they never assert.** Not every story is a test: no "it renders" smoke tests (visual regression owns that).
- **The UI suite mocks everything external** (API, auth, analytics, flags). A spec needing a real provider or backend moves to its own suite folder + config. A live-backend suite stays thin, asserts invariants never seeded values, cleans up in `finally`, never targets staging/prod.
- **Playwright specs are organized by journey, then bucket**: `e2e/ui/<journey>/core/<verb-object>.spec.ts` for the journeys that matter (critical ones carry the `.t0` suffix, `sign-in.t0.spec.ts`) and `e2e/ui/<journey>/extra/` for edge cases plus UX and routing behavior, so importance shows in the tree. Layout checks waiting for a lower layer sit flat in `e2e/cosmetic/`; mocked is `ui/`, real backend `live/`, real analytics `tracking/`. Never name a file for a mechanism or ticket (`*-matrix`, `*-layout`, `DEV-123`).
- **Selectors and multi-step actions live in shared page objects**, not inlined in specs.
- **Type-check the e2e folder in the PR gate** and type fixtures against real output types so drift fails in-PR.
- Dead gates, false-red assertions and behavior-preserving verification: see `leo-debugging-and-verification` → `references/verify-before-asserting.md`.
