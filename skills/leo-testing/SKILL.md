---
name: leo-testing
description: Use when writing, reviewing or restructuring tests: vitest unit tests, vitest browser-mode component tests over Storybook stories (being retired), Playwright UI/e2e specs, spies and mocks, or choosing which test layer covers a behavior. The user's result-over-interaction assertion style and layer rules.
---

# Testing conventions

This skill is the only home of the test layer rules and of the e2e run policy; other files point here. Check commands and the forbidden-runs list: `leo-coder-workflow`. Spec organization, locators, the 10/10 UI test rubric and the core, extra, other planning and scoring of e2e tests: `references/layers-and-e2e.md`. False greens, required-field e2e fallout, test invocation and harness traps: `references/test-traps.md`.

## Layers
- **Static first.** If a type or a lint rule (tsc, Biome, a Grit plugin) can express the constraint, encode it there and write no test for it.
- **One layer per behavior.** Assert each behavior at exactly one layer, the cheapest that can fail for that reason: static, then unit (vitest), then UI (Playwright). Never repeat an assertion at two layers.
- **Backend follows the pyramid.** Most tests are unit tests on handlers, engines, serializers and pure logic with fakes; fewer tests reach a real store; the API regression suite (Bruno) stays thin.
- **Frontend follows the testing diamond.** The wide middle is the mocked Playwright UI suite (the UI spec folder from the repo's `E2E values` key, e.g. `e2e/ui/`). New UI behavior defaults to a Playwright spec.
- **Frontend unit tests only for extracted pure logic** (formatters, mappers, state machines, schema refinements). Extract the logic out of the component, then test it in Node.
- **No new jsdom render tests.** No new component tests (CT: vitest browser mode over Storybook stories, being retired from CI); the one exception is a design-system primitive in the shared UI package with no page to test through. Existing render tests and CT stay until retired and are not extended.
- **Decide by what is rendered, not by what is asserted.** A routed page, a step of a routed flow, or a section of a routed page is tested in the Playwright UI suite. Below page level (fields, pickers, overlays, sheets, tables), test extracted logic in a unit test or the behavior through the page in a UI spec. A Playwright assertion on single-component logic is a smell: push the logic into a unit test. Existing co-located component tests (`*.ct.test.tsx` over `composeStories`) stay until retired.
- **A user goal belongs in the UI suite at any level.** Fill a form and assert the submitted payload: that is a goal, even inside an overlay. An existing overlay component test keeps validation gates, prefill and dirtiness, and stops at the enabled submit.
- **In any new UI test, do not assert geometry** (layout, sizes, `getBoundingClientRect`, `getComputedStyle`) **and do not assert callback spies** (`toHaveBeenCalledWith` and similar); assert the visible result.
- **Story `play` functions only drive a story into a UI state; they never assert.** No "it renders" smoke tests (visual regression owns that).
- **The UI suite mocks everything external** (API, auth, analytics, flags). A spec needing a real provider or backend moves to its own suite folder and config. A live-backend suite stays thin, asserts invariants never seeded values, cleans up in `finally`, never targets staging or prod.
- **Playwright specs are organized by journey, then bucket**: `e2e/ui/<journey>/core/<verb-object>.spec.ts` for the journeys that matter (critical ones carry the `.t0` suffix, `sign-in.t0.spec.ts`; the repo may override how critical journeys are marked, and what is allowed to happen to them, through the "Critical journeys" value in the `## Orchestrator` section of its CLAUDE.md) and `e2e/ui/<journey>/extra/` for edge cases plus UX and routing behavior, so importance shows in the tree. Layout checks waiting for a lower layer sit flat in `e2e/cosmetic/`; mocked is `ui/`, real backend `live/`, real analytics `tracking/`. Never name a file for a mechanism or ticket (`*-matrix`, `*-layout`, `DEV-123`).
- **Selectors and multi-step actions live in shared page objects**, not inlined in specs.
- **Plan every e2e test as core, extra or other with a target score, and write it to hit that score:** core is 10/10 (one test per goal), extra as high as its importance justifies, other on its own contract; the rubric and classes are in `references/layers-and-e2e.md` -> Planning and scoring e2e. The tests bullet of a plan lists them that way.
- **The e2e folder is type-checked** (the web app's typecheck includes the e2e tsconfig): type fixtures against real output types so drift fails in the Types job. The PR gate does not run UI specs, so a UI break shows up only in an orchestrator-proposed run, the post-push run or the post-deploy run.
- **Caching:** every check runs through turbo so its result is cached and shared. A check turbo cannot cache is moved into a turbo task with declared inputs. A shared vitest config at the repo root goes in turbo `globalDependencies`, or the remote cache replays results from the old config.

## Where tests run (all advisory: nothing blocks a merge)
- **PR gate** (the repo's PR checks; its `## Orchestrator` section says whether drafts run it): Biome, Grit plugins on changed files, type check and unit tests of affected packages, the repo's script tests and bundle checks. No UI specs.
- **UI suite:** after pushes to the Integration and Base branches (Orchestrator keys), after deploys, and nightly.
- **Locally:** unit tests and static checks (`leo-coder-workflow`). Playwright runs are the coder's single-spec run of specs it just wrote, or an orchestrator proposal the user consented to: see E2E runs.
- **Run e2e one context at a time, on any server (built artifact or the TanStack Start dev server): `E2E_CONTEXT=<name>`, never one command over spec paths from several contexts.** Chunk along context boundaries so a red names its context and the machine is not overloaded.
- **Run e2e contexts through turbo (`turbo run e2e:ctx:<name>`, workers via `E2E_WORKERS`), never by calling playwright directly.** Turbo caches and shares the result; a variant server (TanStack Start dev) gets its own turbo task with declared inputs, not a bypass.

## E2E runs
1. **Coders run the specs they wrote or changed, one spec file at a time, at most 2 workers, right after writing them, with no consent needed.** They check statically first (the e2e tsc through the package's filtered type check, Biome on the touched files). Before running they start the repo's **Dev server** (its `## Orchestrator` key: command, port, how to override the port), on a free port when the default is taken. Never stop another checkout's server, never `pkill`: track the PID of the server you started and kill it by PID when done. If the spec cannot run (no free port, no override), the report says "not run" and why. A real page bug found by a run is reported, not patched in the page.
2. **Every other run is a proposal made by the orchestrator, only with the user's explicit consent:** a context run, several specs in one run, more than 2 workers, `build:app` or a local production build. The consent covers three things: the mode, the specs or contexts, and the worker count. Never run without it.
3. **The proposal happens only when a full planned body of work (a plan or umbrella) is complete**, never per edit and never per coder. Therefore any work that involves e2e must have a plan, whatever its size.
4. **Modes:**
   - **(a) A few specs changed:** ONE command with the affected spec file paths as arguments (not grep; `-g` only as a refinement inside a file), on the dev server, with the repo's dev-server run command from its `## Orchestrator` E2E values (spec paths as arguments, `--retries=0`, `--workers=<N>`). Default workers 1, confirmed with the user.
   - **(b) A context changed:** a context run on the built artifact, with the repo's context command (a turbo task per context), one context at a time, never batched. No worker cap; the worker count is set the way the repo's E2E values say (never as a hashed turbo argument) and confirmed with the user. A context run is the DEFAULT way to run e2e.
   - **(c) Size:** there is no default cap on the number of specs. For a run that looks too big, the orchestrator may suggest chunking, always along context boundaries (one context at a time); "too big" is judgment, not a number. A change to shared e2e helpers or page objects counts as a change to every context that imports them, proposed in sequence.
5. **The context name** is derived from the spec folder (`e2e/ui/<journey>/...`); the available contexts are the repo's context scripts, named in its `## Orchestrator` E2E values.
6. **No targeted CI runs** (no targeted-CI script, label or PR-body line; the `E2E values` key names any the repo has). Never run the full UI suite or a local production build outside an explicit context run. After a push, CI results are advisory: read them back and fix only new failures in a second pass (`leo-fix-ci`). A local run on a dev server cannot prove a fix for failures that only appear on the deployed build; say so.
7. **Safety:** before trusting a local UI result, check who owns the dev-server port (`reuseExistingServer` silently reuses another checkout's server); kill servers by PID, never `pkill`; watch memory.

## Flaky tests
- **Quarantine a flaky test out of the gating suite with an owner and a deadline, then fix it at its root or delete it; never mask it with retries.** A repo may set the deadline and the tracking (for example a ticket per quarantine) in the `## Orchestrator` section of its CLAUDE.md ("Flaky tests" value) or its own test rules; when it does, follow the repo.
- **Retries are never a fix** (one retry on CI with a trace is only a signal). A test that needs them has a bug to fix.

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
- **Leak check before trusting a green suite:** run the single-worker shuffled vitest (e.g. `pnpm -C <package dir> exec vitest run --maxWorkers=1 --sequence.shuffle.files --sequence.seed=<n> <suspect test files>`) over ~20 seeds, on the suspect files only, never the whole package locally. A multi-worker shuffle spreads files across workers and hides cross-file leaks.
- **Node and browser-mode vitest configs split by filename** (`*.ct.test.tsx` browser, everything else Node); the browser config `include`s only `*.ct.test.tsx` and the Node config must `exclude` them, or the Node run fails on a missing `document`.
- **Shared-UI-package component tests (the only remaining CT): browser-mode projects keep `optimizeDeps: { force: true }`**: CI restores a stale `node_modules/.vite` and a stale prebundle reloads the iframe mid-run. Run one file with the package's vitest `--project=component <file>`. Component-test files that mutate page globals get an `*.ct.isolated.test.tsx` escape hatch, which slows CI, so use sparingly.
- **Browser-mode CT needs the real CSS pipeline** (e.g. the Tailwind plugin) or layout assertions pass against unstyled DOM.
- **PR checks run unit tests on the fast shared registry (`isolate: false`, one turbo package at a time); `--isolate` runs on demand through the repo's isolated-units workflow (named in its `E2E values` or CI docs).** A leaked mock already fails in shared mode, while a fresh registry per file finds order-dependent tests and import-cost regressions before they can block a release.

- Dead gates, false-red assertions and behavior-preserving verification: see `leo-debugging-and-verification` → `references/verify-before-asserting.md`.
- **Count test anti-pattern sites with a script, never score with it:** a per-test before/after count of `.first()`, `toPass`/polls, regex names and CSS locators is repeatable evidence that a fix landed. A rubric score (visible outcome, one behavior, layer fit) comes from reading the test.
