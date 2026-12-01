# Don't test wiring

The composition layer is not unit-tested: the DI registry, app routers, and the event listener. A test that resolves a token to assert `typeof module.method === "function"`, mounts a router for a status code, or parses an envelope through the event union asserts that wiring is wired. `tsc` proves the types; a deploy proves it resolves. No carve-out for a past regression and none for authorization: verify a rule where a test reaches it cheaply (a guard on the permission model, a pure function over roles), never by mounting the composition.

- **Wiring that holds logic has the logic in the wrong file.** Extract to a command/query handler, engine or pure helper taking deps as parameters; test that. The entry keeps: read config, resolve deps, call the handler, format the response.
- **Tell: a file exporting both a pure function and `main`.** The test wants the first and pays the import cost of the second (DI container, SDKs). Splitting it is the point; the speed-up is a side effect.
- **A handler taking its deps as an argument is already extracted**; move it beside the other handlers, out of the entry file that builds `deps`.
- **Mocking the registry is not the fix.** It cuts the import but pins the test to wiring's current shape. Use only where a genuine end-to-end listener test earns its place.
- **Verify exemption by grep** (`DependencyRegistry` in the file). A query handler that constructs a registry internally carries wiring that belongs in its caller.
- Composition tests dominate suite import cost relative to their value; deleting them is a legitimate fix.
