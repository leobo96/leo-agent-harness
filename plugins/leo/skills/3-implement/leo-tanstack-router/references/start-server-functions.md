# TanStack Start: server functions and the module boundary

How a DDD module (`leo-ddd-fcis`) meets a TanStack Start app. The module's folder layout and internals are in `leo-ddd-fcis`. Keys: `Module root` (where modules live), `Server functions folder`, `Import alias` (all in `leo-vocabulary`).

- **Across a serialisation boundary the module returns snapshots, never domain objects.** A server fn result is serialised to the client, so whatever crosses the module's public index at runtime is plain data typed by a snapshot type. (In-process backend callers may take entities; this rule is about the wire.)
- **The client bundle must not reach IO.** The public index exports types and the pure domain helpers a page needs. The factory is exported from a second, server-only entry point (`<Module root>/<module>/server`) imported only from the `Server functions folder`. The production build is a gate-skill step, not a coder's (`leo-coder-workflow`): after export changes, the gate builds and greps the public output for a source URL; a hit means IO code leaked into the browser bundle.
- **Build the module once per server process** in the `Server functions folder` and import that instance from every server fn and API route; per-request construction rebuilds clients on every call.
- **Server fns are thin glue:** validate input, read the clock, call the module, return. Smell: a server fn importing a domain helper, iterating over sources or holding a cache.
- **Scheduled writes are POST API routes** guarded by a bearer secret from the `Secret store` (constant-time compare, length-checked). They take no parameters: the range is server-owned.
- **Server-owned values never come from the client.** TTLs, limits and concurrency live in the module's constants; a request carries only what the user chose.
- **The module returns raw values; the server fn or page formats them.** Times, dates and instants stay in one wire format (for example `HH:MM`, `YYYY-MM-DD`, epoch ms).
- **Imports:** within one folder use `./x`; across folders use the `Import alias`. Outside code imports only a module's public index, never its internals; prefer `import type` when only the shape is needed.
