# Hono routes

- **Routers live in the serving app** (`apps/<app>/routes/<context>.routes.ts`), not in the module. The module exposes methods and stays HTTP-free. Cross-domain middlewares live in a shared `middlewares/` folder.
- **Authorization is a route concern.** Scope the permission middleware by path:
```ts
router.use("/x", requirePermission("x.read"));
router.use("/x/*", requirePermission("x.read"));
```
  A bare `.use(...)` leaks into sibling sub-apps. Commands and queries never resolve entitlements to allow/deny.
- **Instantiate handlers per request.** No singleton handlers.
- **Reads vs writes**: reads are query handlers; mutations go through the command bus endpoint.
- **API-client request in the same change**: each new endpoint adds a request file in the collection mirroring the app it is mounted on (copy a sibling for shape: tags, url variable, inherited auth, a `tests` block asserting status). The URL reflects the real mount, `basePath` included. Ops endpoints with a dangerous variant get two requests (dry-run, execute).
- **Don't HTTP-test plumbing.** A `describe("<route>")` that mounts a Hono app and asserts status codes or that a mock was called tests the framework, and forces a `makeXRoutes(deps?)` seam whose only consumer is the test. Extract the payload mapping or branch decision into a pure exported function and unit-test that; the route stays thin glue. See the testing wiring reference listed in `SKILL.md`.
