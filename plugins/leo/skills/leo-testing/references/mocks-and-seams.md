# Mocks and seams
- **Don't `vi.mock` your own modules.** A shared module registry (`isolate: false`) leaks the first registered mock into every later file. Render with the real Provider holding a fake value, stub `fetch`, or use a filtering fake repository.
- **No `as unknown as` test doubles.** A cast hides signature drift until runtime; make the fake `implements` the interface (advice, not a source rule).
- **Inject SDKs as ports; never swap them with a vitest `alias` or a `test-stubs/` module.** Only one adapter imports the vendor SDK.
- **Repository tests hand the repo a fake client** (`fakeDocumentClient({ query, put })`) instead of `vi.mock`ing the cloud SDK.
- **Reach a browser API through a seam, then test in Node.** Logic touching IndexedDB or storage takes the store as a parameter (`createStorage(store)`); test it with an in-memory store, not in a browser.
- **No runtime `USE_MOCK_DATA` toggle in a hook.** Mocking belongs to the network layer (Playwright route mocks, MSW for Storybook/dev).
- **Share stateful mock logic, never copy it.** Extract the handler's state machine into a pure `*.state.ts` consumed by both the MSW handler and the Playwright route fixture.
- **Write unit tests to pass under `isolate: true` and never load an external library: the code takes it as an injected port and the test passes a seam.** A fresh registry per file makes every real SDK import cost 0.2–0.8 s (for example AWS, an error-monitoring SDK, zod parse trees), and a `vi.mock` of it hides the missing seam.
