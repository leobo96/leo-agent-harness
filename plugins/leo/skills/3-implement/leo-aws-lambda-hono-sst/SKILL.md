---
name: leo-aws-lambda-hono-sst
description: Use when writing or reviewing AWS Lambda entry points, SST stacks/env wiring, Hono routes, DynamoDB repositories (keys, query vs scan, filters, read-boundary normalization), or tests that touch DI/router/listener wiring. The user's backend glue rules.
---

# AWS Lambda / Hono / SST / DynamoDB conventions

Details in `references/`; read the one matching the file you touch.

## Lambda handlers (`references/lambda-handlers.md`)
- **Entry points are thin glue**: read config, resolve deps, call a handler, format the response. Logic lives in a handler/engine that takes deps as parameters.
- **Wrap every handler in the shared observability wrapper**; it owns env vars, auth, body/query validation, response formatting and error reporting.
- **No try/catch around repo calls.** Optional reads use `find()` (returns `null` on a miss); the wrapper reports errors.
- **Static error messages, data in the context object**: `throw new InternalError("Order not found", { orderId })`.
- **Log through an injected `Logger` port**, never `console.warn` or the vendor SDK in domain/route code. Only two files import the error-reporting SDK: the logger adapter and the runtime init/wrapper. Scripts, CLIs and seed tools (`scripts/` and similar) are exempt: console output is their interface, so scope them out of the console rule in the lint config instead of suppressing line by line. Debug and trace chatter is deleted, not logged: an error-monitoring-backed (e.g. Sentry) `Logger` turns every call into an event, so inject a logger only for anomalies (warnings and errors) worth an alert.
- **`level` = should a human look?** `warning` is a genuine anomaly; a legitimate outcome logs nothing.
- **No per-iteration logs. One aggregate log per loop**, after it, with `extra: { failures }`. Only exemption: a loop over a fixed source-declared array.

## SST, config, env (`references/sst-stacks-and-env.md`)
- **A new env var is declared once in a central name list**, then wired in the stack, typed, and the dev process restarted.
- **STAGE-derived values and table names go in a shared config module**, not in the stack `environment:` block. Smells: `process.env.SST_STAGE === "prod" ? ...` in a stack; `xTable.tableName` in `environment:`.
- **Validate required env vars at the composition root** (fail fast on a missing one).
- **Bind a secret only if every invocation reaches it**; otherwise lazy-load it at first use. A bound-but-unset secret takes the whole Lambda down (operational lesson, not a source rule).
- **A "secret not set" error is often two independent bugs:** the value is not set for that stage, and the secret is not bound to that function (an eagerly read secret needs a bind, a lazily read one does not). Diagnose both before fixing, read the function and stage from the error event not from the link filter, and verify the value from the deploy workflow log, since a local CLI may point at another account.
- **Factories take collaborators, not static config** (`leo-ddd-fcis` → `di-and-module-interfaces.md`).

## Hono routes (`references/hono-routes.md`)
- **Routers live in the app that serves them**, not in the domain module. The module is HTTP-free; the router is thin glue.
- **Authorization is a route concern**: gate with a permission middleware scoped by path (`.use("/x", ...)` + `.use("/x/*", ...)`), never a bare `.use(...)`. Commands and queries never decide access.
- **Instantiate handlers per request**, no singletons.
- **A new endpoint ships with its API-client request** (an API-client file, for example Bruno or an HTTP file) in the same change, URL matching the real mount including `basePath`.
- **Never HTTP-test a route.** Extract the logic into a pure function and test that.
- **Check which verbs the gateway routes before picking one:** an HTTP API whose catch-alls are only `GET` and `POST` 404s a `PATCH`/`PUT`/`DELETE` before the Lambda runs; use POST unless the verb is listed.

## DynamoDB (`references/dynamodb.md`)
- **Point read = `GetItem`, list = key-condition `Query`, never `Scan`** (enforced by the `leo-no-dynamodb-scan` plugin, not a source rule). Use the query builder only when filtering a non-key attribute.
- **Always set sort direction explicitly** and paginate to exhaustion, audited per read method.
- **Filtering goes into `list` options backed by a filter expression**, not a `list_by_x` method. A new method only for a GSI query or a heavy projection.
- **Partial updates use a generated update expression** with positional aliases (`#f0`/`:v0`), never hand-rolled or field-name-slugged.
- **A repo composes the DB client; it never inherits persistence.** Repo standard surface: `find` / `list` / `save` (`getById`/`safeGetById`/`safe_get` are legacy).
- **Reads never write; writes never sanitize.** Legacy shapes are normalized in memory at the read boundary, healed by a separate task.
- **Rows that must land together commit in one `TransactWriteItems`.** Cross-module effects are published facts, not two sequential writes.
- **No `db.raw` in a repo: extend the db abstraction (a typed helper or client method) and call that.** A raw call hides the key and condition shape from review and tests.

## Deploys and CloudFormation (`references/sst-deploy-and-cfn.md`)
- **Handler paths are strings; `tsc` never resolves them.** After moving or deleting a Lambda entry, grep every stack for the old path.
- **`sst dev` is a deploy, not local-only**, and never reaps removed stacks. Verify wiring with a real personal-stage deploy; removals and export changes with a real deploy.
- **Unattributed "Validation failed": ask what the stack still owns.** A revert after a rollback is a no-op without a template delta.

## Changing backend surface (`references/change-safety-backend.md`)
- **A new event type must be named in every hardcoded routing allowlist**; `tsc` sees none.
- **Removing a route deletes its API-client request in the same PR**; zero frontend consumers is not proof it is unused.
- **Grep every source tree**: server code and Lambda glue search and compile separately.

## Testing wiring (`references/testing-wiring.md`)
- **Do not unit-test composition**: the DI registry, routers, event listeners, Lambda `main`.
- **A file exporting both a pure function and `main` is mis-split**: move the pure part out and test that.
- **Do not fix slow wiring tests by mocking the registry**; delete the test or extract the logic.

## Type check
- **A filtered typecheck misses sibling packages** (for example the Lambda glue, which has its own tsconfig). The root run is the gate skills' job, scoped by `Typecheck policy` (`leo-coder-workflow`: a coder never runs it).
- **After a cross-package contract change (schema, engine input, exported type), the gate run is forced fresh** (`TURBO_FORCE=true` plus the `Typecheck command`): a cached consumer package stays green against the new type.
