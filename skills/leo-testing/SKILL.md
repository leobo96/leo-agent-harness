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
This section moved to `references/where-tests-run.md` (rules include: PR gate; UI suite; Locally). Read it before working on this topic.

## E2E runs
This section moved to `references/e2e-runs.md` (rules include: Dev server; Modes; (a) A few specs changed; (b) A context changed; (c) Size; The context name). Read it before working on this topic.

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
This section moved to `references/suite-hygiene.md` (rules include: Leak check before trusting a green suite; Node and browser-mode vitest configs split by filename; Browser-mode CT needs the real CSS pipeline; Count test anti-pattern sites with a script, never score with it). Read it before working on this topic.

