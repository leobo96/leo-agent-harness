---
name: leo-testing-v2
description: v2 test-strategy variant — only for plannix-orchestrator-v2 sessions; do not use otherwise. Use when writing, reviewing or restructuring tests: vitest unit tests, Playwright UI/e2e specs, the remaining fe-common component tests, spies and mocks, or choosing which test layer covers a behavior. Leo's result-over-interaction assertion style and layer rules.
---

> v2 is switched on locally with `claude --agent plannix-orchestrator-v2` or `"agent": "plannix-orchestrator-v2"` in the gitignored `.claude/settings.local.json`.

# Testing conventions v2

This skill is the only home of the test layer rules; other v2 files point here. How to run checks and UI specs, and the forbidden runs: `leo-coder-workflow-v2`. Spec organization and locators: `references/layers-and-e2e.md`. False greens, required-field e2e fallout and harness traps: `references/test-traps.md`.

## Layers
- **Static first.** If a type or a lint rule (tsc, Biome, a Grit plugin) can express the constraint, encode it there and write no test for it.
- **One layer per behavior.** Assert each behavior at exactly one layer, the cheapest that can fail for that reason: static, then unit (vitest), then UI (Playwright). Never repeat an assertion at two layers.
- **Backend follows the pyramid.** Most tests are unit tests on handlers, engines, serializers and pure logic with fakes; fewer tests reach a real store; the API regression suite (Bruno) stays thin.
- **Frontend follows the testing diamond.** The wide middle is the mocked Playwright UI suite (`apps/web/e2e/ui/`). New UI behavior defaults to a Playwright spec.
- **Frontend unit tests only for extracted pure logic** (formatters, mappers, state machines, schema refinements). Extract the logic out of the component, then test it in Node.
- **No new jsdom render tests.** No new component tests (CT: vitest browser mode over Storybook stories); the one exception is a design-system primitive in `packages/fe-common` with no page to test through. Existing render tests and CT stay until retired and are not extended.
- **Decide by what is rendered, not by what is asserted.** A routed page, a step of a routed flow, or a section of a routed page is tested in the UI suite. Below page level (fields, pickers, overlays, sheets, tables), test extracted logic in a unit test or the behavior through the page in a UI spec. A Playwright assertion on single-component logic is a smell: push the logic into a unit test.
- **A user goal belongs in the UI suite at any level.** Filling a form and asserting the submitted payload is a goal, even inside an overlay.
- **In any new UI test, do not assert geometry** (layout, sizes, `getBoundingClientRect`, `getComputedStyle`) **and do not assert callback spies** (`toHaveBeenCalledWith` and similar); assert the visible result.
- **Story `play` functions only drive a story into a UI state; they never assert.** No "it renders" smoke tests.
- **The UI suite mocks everything external** (API, auth, analytics, flags). A spec needing a real provider or backend moves to its own suite folder and config. A live-backend suite stays thin, asserts invariants never seeded values, cleans up in `finally`, never targets staging or prod.
- **Playwright specs are organized by user goal:** folder = product area, file = verb + object (`update-family-details.spec.ts`), never a mechanism or ticket (`*-matrix`, `*-layout`, `DEV-123`).
- **Selectors and multi-step actions live in shared page objects**, not inlined in specs.
- **The e2e folder is type-checked** (`web`'s `check` includes `e2e/tsconfig.json`): type fixtures against real output types so drift fails in the Types job. PR Checks do not run UI specs, so a UI break shows up only in the targeted run, the post-push run or the post-deploy run.
- **Caching:** every check runs through turbo so its result is cached and shared. A check turbo cannot cache is moved into a turbo task with declared inputs. A shared vitest config at the repo root goes in turbo `globalDependencies`, or the remote cache replays results from the old config.

## Where tests run (all advisory: nothing blocks a merge)
- **PR Checks** (non-draft PRs to `dev` or `staging`): Biome, Grit plugins on changed files, type check and unit tests of affected packages, `pnpm test:scripts`, the services bundle check. No UI specs.
- **UI suite:** after pushes to `dev` and `staging`, after deploys, and nightly. Tests tagged `@quarantine` are skipped there and run only in the nightly quarantine job.
- **Targeted UI run:** 1–3 specs on demand (`pnpm e2e:ci --specs …`), on the dev server, no production build.
- **Locally:** at most 3 specs with `--workers=1`, through the repo's heavy-run wrapper if it has one (e.g. `pnpm agent-check ui --specs …`), only when few agents are active.

## Flaky tests
- **A test that fails intermittently is quarantined:** add `@quarantine` to its `test`/`describe` title plus `annotation: { type: "quarantine", description: "owner=<name> until=<YYYY-MM-DD>" }`, then fix or delete it before that date.
- **Retries are never a fix.** A test that needs them is quarantined.

## Assertions
- **Assert results, not interactions in UI tests**: a UI test (components, pages, stories, Playwright) asserts the visible result, never a callback spy. Outside the UI (units, backend, packages) `toHaveBeenCalledWith` is fine when it makes sense: the call IS the contract (a payload leaving the system to a third party, assert the wire shape), a collaborator call whose arguments are the behavior, or the absence of a call is the behavior (`not.toHaveBeenCalled()` proving a guard held, e.g. no double charge). Prefer a result assertion (returned value, persisted state, a recording fake) when one exists naturally, but do not contort a test to avoid a spy that says it best. The `leo-no-called-with-assertion` rule is meant to run on UI tests only: scope it to the UI test globs in the consumer's lint config; it still exempts spies on boundary names (Slack, Stripe, Mixpanel, ActiveCampaign, Airtable, Flanks, Intercom, Helix, Spoki, SQS, DynamoDB, Redis, Sentry, scheduler, notifier, fetch, publish) by name.
- **Judge each `expect`, not the file.** One file may legitimately hold a wire-payload assertion next to internal ones.
- **Never spy on observability** (`captureException`, `captureMessage`, `logSpy`, `consoleSpy`), not even with `.not.toHaveBeenCalled()`. Inject a `Logger` port, pass a `RecordingLogger`, assert on its `entries`.
- **Don't test a library.** If the assertion holds only when a third-party package behaves as documented, you are testing the vendor. Extract the logic of your own (unit conversion, attribute mapping, guard) into a pure function and test that.
- **No silent-pass guards.** `if (await loc.isVisible().catch(() => false)) {...}` defeats the test; use `await expect(loc).toBeVisible()` and fail loudly.
- **Copy assertions come verbatim from the message/glossary source**, never retyped.
- **A non-default timeout carries a one-line comment with the WHY** (cold compile, mutation + refetch chain).

## Mocks and seams
- **Don't `vi.mock` your own modules.** Unit suites that share one module registry (`isolate: false`) leak the first registered mock into every later file. Render with the real Provider holding a fake value, stub `fetch`, or use a filtering fake repository.
- **No `as unknown as` test doubles.** A cast hides signature drift until runtime; make the fake `implements` the interface (advice, not a source rule).
- **Inject SDKs as ports; never swap them with a vitest `alias` or a `test-stubs/` module.** Only one adapter imports the vendor SDK.
- **Repository tests hand the repo a fake client** (`fakeDocumentClient({ query, put })`) instead of `vi.mock`ing the cloud SDK.
- **Reach a browser API through a seam, then test in Node.** Logic touching IndexedDB or storage takes the store as a parameter (`createStorage(store)`); test it with an in-memory store, not in a browser.
- **No runtime `USE_MOCK_DATA` toggle in a hook.** Mocking belongs to the network layer (Playwright route mocks, MSW for Storybook/dev).
- **Share stateful mock logic, never copy it.** Extract the handler's state machine into a pure `*.state.ts` consumed by both the MSW handler and the Playwright route fixture.

## Don't test wiring
- **Never unit-test a file whose imports reach the DI container**: lambda/handler entry points, webhook routes, `main` exports, and "extracted for testability" helpers in the same file. It is parse, dispatch, log. Importing it loads the whole app graph. Extract real logic into a command/query handler taking its deps as parameters and test that. If asked to test a handler-shaped file, push back and ask which underlying domain function to test.

## Suite hygiene
- **Leak check before trusting a green suite:** `pnpm -C <package dir> exec vitest run --maxWorkers=1 --sequence.shuffle.files --sequence.seed=<n> <suspect test files>` over ~20 seeds, on the suspect files only, never the whole package locally. A multi-worker shuffle spreads files across workers and hides cross-file leaks.
- **fe-common component tests (the only remaining CT):** Node and browser-mode configs split by filename (`*.ct.test.tsx` browser, everything else Node); browser-mode projects keep `optimizeDeps: { force: true }` and the real CSS pipeline (the Tailwind plugin). Run one file with `pnpm -C packages/fe-common exec vitest run --project=component <file>`.
- Dead gates, false-red assertions and behavior-preserving verification: see `leo-debugging-and-verification` → `references/verify-before-asserting.md`.
