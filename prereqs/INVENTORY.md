# Prerequisite inventory

Things Leo's skills presuppose exist in a target repo. Each is detected by content grep (works with any folder names), then installed from `prereqs/templates/<id>/`.

## Conventions

- `$PLUGIN` = plugin root. Templates live at `$PLUGIN/prereqs/templates/<id>/`.
- **Override a path**: the repo may carry `.claude/prereqs.json` as `{ "<id>": { "path": "<dir or file>" } }`. If the key is missing, use the default path. When neither exists and the repo layout differs, locate the nearest existing sibling of the same kind (`packages/*/src`, `src/lib`, `src/shared`) and ask once.
- **AUTO** = copy, adapt the named imports, done; no question. **ASK** = the template carries `TODO(ask)` markers; resolve each question before installing, then delete the marker.
- Detection commands use `G='grep -rlE --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist'`. Empty output = missing. Detection checks content, never a path.
- Verify commands run from the repo root; substitute the repo's test runner for `vitest` if it differs.
- Biome rules need Biome 2.x (`plugins` in `biome.json`).

## Summary

| id | kind | mode | default path |
|---|---|---|---|
| unwrap-nullable | code-helper | AUTO | `src/shared/schemas/unwrap-nullable.ts` |
| internal-error | code-helper | AUTO | `src/shared/errors/internal-error.ts` |
| logger-port | wrapper | AUTO | `src/shared/logging/logger.port.ts` |
| fe-logger-context | wrapper | AUTO | `src/shared/logging/logger-context.tsx` |
| fake-document-client | test-double | AUTO | `src/shared/testing/fake-document-client.ts` |
| dynamodb-update-expression | code-helper | AUTO | `src/shared/dynamodb/update-expression.ts` |
| playwright-mock-api | test-double | AUTO | `e2e/_fixtures/mock-api.ts` |
| biome-no-as-cast | lint-config | AUTO | `biome-plugins/leo-no-as-cast.grit` |
| biome-no-observability-assertions | lint-config | AUTO | `biome-plugins/no-observability-assertions.grit` |
| module-generator | generator | ASK | `scripts/gen-module.ts` + `scripts/gen-module/` |
| es-module-generator | generator | ASK | `scripts/gen-es-module.ts` + `scripts/gen-es-module/` |
| guard-module-boundary | guard-test | ASK | `src/modules/__tests__/module-boundary.test.ts` |
| guard-module-cycles | guard-test | ASK | `src/modules/__tests__/module-cycles.test.ts` |
| guard-repository-naming | guard-test | ASK | `src/modules/__tests__/repository-naming.test.ts` |
| guard-cross-module-queries | guard-test | ASK | `src/modules/__tests__/cross-module-queries.test.ts` |
| shared-constants-guards | code-helper | ASK | `packages/constants/src/<topic>.constants.ts` |
| money-primitive | code-helper | ASK | `src/shared/money/money.ts` |
| vendor-logger-adapter | wrapper | ASK | `src/shared/logging/vendor-logger.adapter.ts` |
| lambda-handler-wrapper | wrapper | ASK | `src/shared/lambda/wrap-handler.ts` |
| biome-no-vendor-sdk-import | lint-config | ASK | `biome-plugins/no-vendor-sdk-import.grit` |
| biome-no-mock-own-modules | lint-config | ASK | `biome-plugins/no-mock-own-modules.grit` |
| biome-no-registry-outside-wiring | lint-config | ASK | `biome-plugins/no-registry-outside-wiring.grit` |
| test-providers | wrapper | ASK | `src/testing/test-providers.tsx` |
| glossary-module | config | ASK | `<module>/glossary.ts` |
| vitest-node-browser-split | config | ASK | `vitest.config.ts` + `vitest.browser.config.ts` |
| env-name-list | config | ASK | `infra/config/env-names.ts` |
| lazy-secret | code-helper | ASK | `src/shared/secrets/get-secret-lazy.ts` |
| notifier | wrapper | ASK | `src/shared/notifier/notifier.ts` |
| api-client-request | config | ASK | `api-client/<app>/<endpoint>.http` |
| pre-push-typecheck | config | ASK | `.husky/pre-push` |

Install order: `internal-error`, `logger-port`, then the rest (templates import those two by relative path; rewrite the import to the installed location).

---

## unwrap-nullable
- **required-by**: zod-schemas, "Commands: ADD = required half + `unwrapNullable(nullable half)`, never `.partial()`".
- **why**: peels `.nullable()` per field and applies `.optional()`, so a stated null is distinguishable from a value.
- **detection**: `$G 'export (function|const) unwrapNullable' --include='*.ts' .`
- **kind** code-helper · **mode** AUTO · **zod** v4 (`z.core.$ZodType`); v3 needs `.def`-free rewrite, see Adapt.
- **template**: `templates/unwrap-nullable/unwrap-nullable.ts` (+ `.test.ts`)
- **Adapt**: nothing but the install location; zod v3 repos replace `z.core.$ZodType` with `z.ZodTypeAny` and `z.optional(x)` with `x.optional()`.
- **Where to place**: default `src/shared/schemas/`; next to the repo's other shared zod schemas (`grep -rl "from \"zod\"" --include='*.ts'` and take the shared/common folder). Override via `.claude/prereqs.json`.
- **How to implement**: 1. Copy both files. 2. Fix the zod major as above. 3. Add the test to the runner's include (default globs already match `*.test.ts`).
- **Usage**:
```ts
const addCommand = xRequiredSchema.extend(unwrapNullable(xNullableSchema).shape);
addCommand.safeParse({ note: null }).success; // false: absent or a value, never null
```
- **Verify**: `vitest run unwrap-nullable`

## internal-error
- **required-by**: aws-lambda-hono-sst, "Static error messages, data in the context object".
- **why**: gives `throw new InternalError("Order not found", { orderId })` a home so messages stay groupable.
- **detection**: `$G 'class InternalError' --include='*.ts' .`
- **kind** code-helper · **mode** AUTO
- **template**: `templates/internal-error/internal-error.ts`
- **Adapt**: if the repo has an error base class, extend it instead of `Error`.
- **Where to place**: default `src/shared/errors/`; the folder of any existing error classes.
- **How to implement**: 1. Copy. 2. Re-point importers (`dynamodb-update-expression`, wrapper) to the installed path.
- **Usage**:
```ts
const order = await repo.find(userId, orderId);
if (order === undefined) throw new InternalError("Order not found", { orderId });
```
- **Verify**: `grep -rn 'class InternalError' --include='*.ts' --exclude-dir=node_modules .`

## logger-port
- **required-by**: aws-lambda-hono-sst (log through an injected Logger), testing (assert on `RecordingLogger.entries`).
- **why**: one observability seam for domain code, recordable in tests, backed by a vendor adapter in production.
- **detection**: `$G 'class RecordingLogger' --include='*.ts' .` and `$G 'interface Logger' --include='*.ts' .`
- **kind** wrapper · **mode** AUTO
- **template**: `templates/logger-port/logger.port.ts` (+ `logger.port.test.ts`)
- **Adapt**: frontend-only repos delete `flush`; drop `fingerprint`/`user` if the vendor has no equivalent.
- **Where to place**: default `src/shared/logging/`; in a monorepo, a shared package both apps import (`packages/*/src/logging/`).
- **How to implement**: 1. Copy. 2. Export from the package/barrel the repo uses. 3. Install `vendor-logger-adapter` (ASK) as the production implementation.
- **Usage**:
```ts
const logger = new RecordingLogger();
await new ImportHandler({ logger }).execute(input);
expect(logger.entries).toEqual([{ level: "warning", message: "Skipped unknown row", context: { extra: { row: 3 } } }]);
```
- **Verify**: `tsc --noEmit && vitest run logger.port`
- **Verification status**: tested (vitest 5.0.5: `RecordingLogger` entries, `NoopLogger`, flush) and type-checked (strict).

## fe-logger-context
- **required-by**: react-query-and-forms, "Report through an injected logger; tests wrap with a recording logger".
- **why**: hooks and components get the Logger from context, never the vendor SDK.
- **detection**: `$G 'useLogger' --include='*.tsx' --include='*.ts' .` and `$G 'createContext<Logger' --include='*.tsx' .`
- **kind** wrapper · **mode** AUTO (frontend with React only)
- **template**: `templates/fe-logger-context/logger-context.tsx` (+ `logger-context.test.tsx`)
- **Adapt**: import path of `logger.port`.
- **Where to place**: default `src/shared/logging/`; beside `logger-port`.
- **How to implement**: 1. Copy. 2. Mount `<LoggerProvider logger={vendorLogger}>` at the app root. 3. Register `NoopLoggerProvider` in `test-providers`.
- **Usage**:
```tsx
const logger = useLogger();
const submit = useMutation({ mutationFn, onError: (error) => logger.error(error, { tags: { feature: "invoice" } }) });
// test: render(<LoggerProvider logger={recording}><Form /></LoggerProvider>)
```
- **Verify**: `tsc --noEmit && vitest run logger-context`; the test needs the automatic JSX runtime.
- **Verification status**: tested without a DOM (vitest 5.0.5 + `react-dom/server` `renderToString`, React 19: provided logger reaches the hook, throws outside a provider, `NoopLoggerProvider`) and type-checked (strict, react-jsx). The test config needs the automatic JSX runtime; a browser or CT run is not exercised.

## fake-document-client
- **required-by**: testing, "Repository tests hand the repo a fake client instead of `vi.mock`ing the cloud SDK".
- **why**: a real `DynamoDBDocument` whose unlisted calls throw, so a repo test fakes only what it reaches.
- **detection**: `$G 'fakeDocumentClient' --include='*.ts' .` (applies only when `@aws-sdk/lib-dynamodb` is a dependency: `grep -l lib-dynamodb package.json`).
- **kind** test-double · **mode** AUTO (skip if no DynamoDB)
- **template**: `templates/fake-document-client/fake-document-client.ts` (+ `fake-document-client.test.ts`)
- **Adapt**: none. Other stores: write the equivalent (`fakePgPool`) from the same idea.
- **Where to place**: default `src/shared/testing/`; the repo's existing test-fixtures folder (`__fixtures__`, `test-utils`).
- **How to implement**: 1. Copy. 2. Import it in each `*.dynamoRepo.test.ts`.
- **Usage**:
```ts
const client = fakeDocumentClient({ query: async () => ({ Items: [row] }) });
const repo = new OrdersDynamoRepo({ db: new Db(client) });
expect(await repo.list("user-1")).toEqual([order]);
```
- **Verify**: `tsc --noEmit && vitest run fake-document-client`
- **Verification status**: tested (vitest 5.0.5, real `@aws-sdk/lib-dynamodb` client: a listed method reaches the fake with its args, unlisted calls reject, an empty list rejects every call) and type-checked (strict).

## dynamodb-update-expression
- **required-by**: aws-lambda-hono-sst/dynamodb, "Partial updates use a generated expression with positional aliases".
- **why**: hand-rolled or slugged aliases collide on long names sharing a prefix.
- **detection**: `$G 'export function buildUpdateExpression' --include='*.ts' .` (skip when no DynamoDB).
- **kind** code-helper · **mode** AUTO
- **template**: `templates/dynamodb-update-expression/update-expression.ts` (+ `update-expression.test.ts`)
- **Adapt**: `InternalError` import.
- **Where to place**: default `src/shared/dynamodb/`; the DB-wrapper package/folder.
- **How to implement**: 1. Copy. 2. Re-point the `InternalError` import. 3. Use it in every repo `update`/`save`.
- **Usage**:
```ts
const parts = buildUpdateExpression(removeUndefinedDeep(row), { skipKey: "id" });
await db.update({ TableName, Key: { id }, ...parts });
```
- **Verify**: `tsc --noEmit && vitest run update-expression`
- **Verification status**: tested (vitest 5.0.5: positional aliases, skipKey, remove-only, set+remove, empty throws, `removeUndefinedDeep` depth and empty-object pruning) and type-checked (strict).

## playwright-mock-api
- **required-by**: testing, "The UI suite mocks everything external; mocking belongs to the network layer".
- **why**: host-agnostic route mocks plus wire-payload capture, so specs never need a real backend or an in-hook mock toggle.
- **detection**: `$G 'export async function mockApi' --include='*.ts' .` (skip when no Playwright: `grep -l '@playwright/test' package.json`).
- **kind** test-double · **mode** AUTO
- **template**: `templates/playwright-mock-api/mock-api.ts` (+ `mock-api.test.ts`)
- **Adapt**: `interceptCommand` assumes a `{ command, data }` POST body; change the discriminator key if the repo's bus differs.
- **Where to place**: default `e2e/_fixtures/` beside the shared page objects; same folder for every suite (no cross-folder reach-in).
- **How to implement**: 1. Copy. 2. Import from specs. 3. Add per-endpoint typed body fixtures beside the hooks.
- **Usage**:
```ts
await mockApi(page, [{ url: endpoints.getOrders, body: ordersMock }]);
const captured = await interceptCommand(page, /\/orders\/commands/, "create-order");
await page.getByRole("button", { name: "Save" }).click();
await expect.poll(() => captured.payload?.command).toBe("create-order");
```
- **Verify**: `tsc --noEmit` over the e2e folder, `vitest run mock-api` (pure parts), then one Playwright spec using `mockApi` for the real browser path.
- **Verification status**: pure parts tested (vitest 5.0.5 with a stub `Page`: `toRoutePattern` host/localhost/escaping/empty, `mockApi` method fallback/status/headers/delay/holdUntil, `interceptCommand` capture/ignore/non-POST) and type-checked against `@playwright/test`; NOT run in a real browser, so matching against live requests is unverified.

## biome-no-as-cast
- **required-by**: rules/leo-core.md + typescript-core, "No `as` casts without asking".
- **why**: lint-time enforcement of the cast rule; the hook only greps.
- **detection**: `grep -lE 'leo-no-as-cast\.grit' biome.json biome.jsonc 2>/dev/null`
- **kind** lint-config · **mode** AUTO
- **template**: `templates/biome-no-as-cast/biome.snippet.jsonc` (rule itself: `$PLUGIN/biome-plugins/leo-no-as-cast.grit`, with fixtures and `test.sh`).
- **Adapt**: the `includes` globs.
- **Where to place**: copy the `.grit` to `<repo>/biome-plugins/`; merge the snippet into `biome.json` `overrides`.
- **How to implement**: 1. `cp $PLUGIN/biome-plugins/leo-no-as-cast.grit biome-plugins/`. 2. Merge the snippet. 3. Fix or `biome-ignore` existing casts only with approval.
- **Usage**: `const value = raw as Foo;` now fails lint; `const kinds = ["a"] as const;` passes.
- **Verify**: `echo 'export const x = 1 as number;' > /tmp/probe.ts && biome lint /tmp/probe.ts` reports a plugin diagnostic (copy under the repo if `includes` excludes /tmp).

## biome-no-observability-assertions
- **required-by**: testing, "Never spy on observability".
- **why**: blocks `expect(captureException)`, `logSpy`, `consoleSpy` in tests.
- **detection**: `grep -lE 'no-observability-assertions' biome.json biome.jsonc 2>/dev/null`
- **kind** lint-config · **mode** AUTO
- **template**: `templates/biome-no-observability-assertions/no-observability-assertions.grit`
- **Adapt**: add the repo's own spy names to the regex.
- **Where to place**: `biome-plugins/`; register under an override whose `includes` is the test globs, excluding the logger's own tests.
- **How to implement**: 1. Copy. 2. Add override `{ "includes": ["**/*.test.{ts,tsx}"], "plugins": ["./biome-plugins/no-observability-assertions.grit"] }`.
- **Usage**: `expect(captureException).toHaveBeenCalled()` fails lint; use `expect(logger.entries)` on a `RecordingLogger`.
- **Verify**: lint a probe test file containing the banned line; expect one plugin diagnostic.

## guard-module-boundary
- **required-by**: ddd-fcis, "`index.ts` is the only door; a guard test can assert no outside file imports a deeper path".
- **why**: Biome cannot match a path alias reliably; a test proves nothing reaches past a module's index.
- **detection**: `$G 'deepImportsFromOutside|reached through its index' --include='*.test.ts' .`
- **kind** guard-test · **mode** ASK
- **questions**: (1) modules directory; (2) the import specifier that names a module root (`@app/modules`, `src/modules`, a tsconfig alias); (3) source roots to scan (include sibling trees such as `functions/src`); (4) who may deep-import (composition root, fixtures); (5) a migrated-modules ledger or all modules; (6) the minimum module count.
- **template**: `templates/guard-module-boundary/` (`guard-config.ts`, `guard-fs.ts`, `module-boundary.test.ts`; config and fs are shared by the three sibling guards).
- **Adapt**: set the `TODO(ask)` constants in `guard-config.ts`; change the sibling-guard imports `../guard-module-boundary/` to `./`.
- **Where to place**: default `<modulesDir>/__tests__/`; any folder the runner picks up.
- **How to implement**: 1. Answer questions. 2. Copy the three files together. 3. Fix `guard-config.ts`. 4. Run once; fix real violations or list the deliberate ones in `ALLOWED_DEEP_PATHS`.
- **Usage**: failing output lists offenders, e.g. `["src/jobs/run.ts"]`, for `import { Repo } from "@app/modules/orders/internal/repo"`.
- **Verify**: `vitest run module-boundary`, then plant a deep import in a scratch file and confirm red.

## guard-module-cycles
- **required-by**: ddd-fcis (module = one door; a module never imports its own barrel; modules form a DAG).
- **why**: type-only cycles type-check clean and break at module-init.
- **detection**: `$G 'stronglyConnectedComponents' --include='*.test.ts' .`
- **kind** guard-test · **mode** ASK · **questions**: same as `guard-module-boundary` (shares its `guard-config.ts`).
- **template**: `templates/guard-module-cycles/module-cycles.test.ts`
- **Adapt**: imports from `./guard-config` and `./guard-fs`.
- **Where to place**: same `__tests__/` as the boundary guard.
- **How to implement**: install `guard-module-boundary` first, then copy this file and fix its two relative imports.
- **Usage**: red output `["orders <-> billing"]` names the cycle whole.
- **Verify**: `vitest run module-cycles`

## guard-repository-naming
- **required-by**: ddd-fcis, "Implementations name the store; a bare `.repo.ts` is the interface in `core/repos/`".
- **why**: a lint cannot see the correspondence between a filename and the class inside it.
- **detection**: `$G 'implementationFiles|DECLARES_REPOSITORY' --include='*.test.ts' .`
- **kind** guard-test · **mode** ASK
- **questions**: (1) module/implementations folder names if the repo does not use `implementations/`; (2) list of modules that own persistence (the guard fails when the list and the tree disagree); (3) accepted store suffixes.
- **template**: `templates/guard-repository-naming/repository-naming.test.ts`
- **Adapt**: `MODULES_WITH_PERSISTENCE`, folder name, regexes.
- **Where to place**: same `__tests__/` as the boundary guard.
- **How to implement**: install `guard-module-boundary` config first, answer the questions, copy, run once and paste the reported module set into `MODULES_WITH_PERSISTENCE`.
- **Usage**: `orders/implementations/orders.repo.ts` fails; rename to `orders.dynamoRepo.ts` and keep the interface in `core/repos/orders.repo.ts`.
- **Verify**: `vitest run repository-naming`

## guard-cross-module-queries
- **required-by**: ddd-fcis, "A query joining another module's data belongs in composed views".
- **why**: cross-module reads inside a module make two modules mutually definable.
- **detection**: `$G 'crossModuleQueries|AWAITING_MOVE' --include='*.test.ts' .`
- **kind** guard-test · **mode** ASK
- **questions**: (1) query-handler file suffix (`.qh.ts`); (2) is there a composed-views layer outside `modules/`; if not, skip this guard; (3) initial `AWAITING_MOVE` / `STAYS` lists.
- **template**: `templates/guard-cross-module-queries/cross-module-queries.test.ts`
- **Adapt**: suffix, lists, config imports.
- **Where to place**: same `__tests__/`.
- **How to implement**: install boundary config, copy, run once, seed `AWAITING_MOVE` with current offenders (the list only shrinks).
- **Usage**: a handler importing `@app/modules/billing` from `orders` appears in red until moved or listed in `STAYS` with a reason.
- **Verify**: `vitest run cross-module-queries`

## shared-constants-guards
- **required-by**: typescript-core, "A list used by more than one app lives in the shared constants package next to its `isXType` guard".
- **why**: enum types derive from one const array and consumers narrow with the guard instead of re-writing `.some(...)`.
- **detection**: `$G 'export function is[A-Z][A-Za-z]*Type\(value: unknown\): value is' --include='*.ts' .`
- **kind** code-helper · **mode** ASK
- **questions**: is there a shared constants package/folder (name, import alias); which existing lists are read by 2+ apps (candidates to move).
- **template**: `templates/shared-constants-guards/coverage.constants.ts` (the shape to copy per list).
- **Adapt**: replace the sample taxonomy.
- **Where to place**: default `packages/constants/src/`; else `src/shared/constants/`. A package must be a workspace member declared once in the dependency catalog if several apps consume it.
- **How to implement**: 1. Create the package/folder if absent (ASK). 2. Copy the shape per shared list. 3. Replace `xs.some(...)` call sites with the guard.
- **Usage**:
```ts
const parsed = isCoverageType(input.type) ? input.type : undefined;
export type CoverageType = (typeof coverageTypes)[number];
```
- **Verify**: `tsc --noEmit && grep -rn 'as const;' --include='*.constants.ts' <path> | head -3`

## money-primitive
- **required-by**: rules/leo-core.md + typescript-core (integer cents or Decimal.js; totals pivot through one conversion).
- **why**: float math on money produces cent drift; one primitive owns rounding and currency mixing.
- **detection**: `$G 'class Money\b|Decimal\(' --include='*.ts' .` and `grep -l decimal.js package.json`
- **kind** code-helper · **mode** ASK
- **questions**: (1) integer minor units vs Decimal.js (if Decimal.js is a dependency use it); (2) the repo's currency type; (3) minor-unit scale per currency; (4) rounding mode.
- **template**: `templates/money-primitive/money.ts` (+ `money.test.ts`) (minor-unit integers, half-away-from-zero rounding, `Money.total` with an injected converter).
- **Adapt**: `Currency`, `MINOR_PER_MAJOR`.
- **Where to place**: default `src/shared/money/`; the domain package's value-objects folder.
- **How to implement**: 1. Answer questions. 2. Copy. 3. Replace float arithmetic in new code; migrating old code is a separate, explicitly requested change.
- **Usage**:
```ts
const total = Money.total(rows.map((row) => Money.ofMinor(row.cents, row.currency)), "EUR", convert);
const fee = Money.ofMajor(19.99, "EUR").multiply(0.22);
```
- **Verify**: `tsc --noEmit && vitest run money`
- **Verification status**: tested (vitest 5.0.5: add/subtract/multiply/total, currency mismatch, immutability, half-away-from-zero rounding) and type-checked (strict). The test found and fixed two bugs: `ofMajor(1.005)` gave 100 minor units (binary noise; now normalized with `toPrecision(15)` before rounding) and a negative amount rounding to zero returned `-0`.

## vendor-logger-adapter
- **required-by**: aws-lambda-hono-sst, "Only one adapter file imports the error-reporting SDK".
- **why**: production implementation of `Logger`; the single vendor boundary.
- **detection**: `$G 'implements Logger' --include='*.ts' --exclude='*.test.ts' .` returning a file other than `RecordingLogger`/`NoopLogger`.
- **kind** wrapper · **mode** ASK
- **questions**: vendor (Sentry, Datadog, none yet); runtime (Lambda needs `flush`); stage fingerprinting wanted.
- **template**: `templates/vendor-logger-adapter/vendor-logger.adapter.ts`
- **Adapt**: write the default client factory for the vendor at the `TODO(ask)`; keep it the only importer of the SDK.
- **Where to place**: default `src/shared/logging/` beside `logger.port.ts`.
- **How to implement**: 1. Choose vendor. 2. Copy. 3. Build `new VendorLogger(client)` at the composition root. 4. Install `biome-no-vendor-sdk-import` exempting this file.
- **Usage**:
```ts
const logger = new VendorLogger({ captureEvent: Sentry.captureEvent, captureException: Sentry.captureException, flush: Sentry.flush });
logger.log("warning", "Skipped 2 of 10", { extra: { failures } });
```
- **Verify**: `tsc --noEmit && grep -rln "@sentry/" --include='*.ts' --exclude-dir=node_modules src` lists only this file (and runtime init).

## lambda-handler-wrapper
- **required-by**: aws-lambda-hono-sst, "Wrap every handler in the shared observability wrapper".
- **why**: one place owns env reading, error reporting and flush; entries stay thin glue.
- **detection**: `$G 'export (const|function) (wrap[A-Za-z]*Handler|withLambdaLogging)' --include='*.ts' .`
- **kind** wrapper · **mode** ASK
- **questions**: trigger kinds (HTTP gateway, queue, cron); auth and body/query validation in the wrapper or a Hono middleware; response format.
- **template**: `templates/lambda-handler-wrapper/wrap-handler.ts` (+ `wrap-handler.test.ts`) (env validation, error log, flush).
- **Adapt**: add auth/validation/response formatting at the `TODO(ask)`; `Logger` import.
- **Where to place**: default `src/shared/lambda/`; the shared backend utils package.
- **How to implement**: 1. Answer questions. 2. Copy. 3. Wrap every entry; keep `new Registry(...)` spelled out in the entry.
- **Usage**:
```ts
export const main = wrapHandler({ envVarNames, logger, handler: async (event, { env }) => importOrders(deps(env), event) });
```
- **Verify**: `tsc --noEmit && vitest run wrap-handler`
- **Verification status**: tested (vitest 5.0.5: result passthrough, env/logger exposure, flush with 2000 ms on success and failure, log+rethrow, missing-env message, per-invocation env read) and type-checked (strict). Not run inside a real Lambda runtime.

## biome-no-vendor-sdk-import
- **required-by**: aws-lambda-hono-sst (only the logger adapter imports the vendor SDK).
- **why**: lint backstop for the adapter boundary.
- **detection**: `grep -lE 'no-vendor-sdk-import|no-sentry-sdk-import' biome.json biome.jsonc 2>/dev/null`
- **kind** lint-config · **mode** ASK · **questions**: vendor package pattern(s); files allowed to import it (adapter, runtime init).
- **template**: `templates/biome-no-vendor-sdk-import/no-vendor-sdk-import.grit`
- **Adapt**: regex at the `TODO(ask)`.
- **Where to place**: `biome-plugins/`.
- **How to implement**: copy; add override `{ "includes": ["src/**", "!src/shared/logging/vendor-logger.adapter.ts"], "plugins": [...] }`.
- **Usage**: `import * as Sentry from "@sentry/node"` in a route fails lint.
- **Verify**: lint a probe file with the import; expect one plugin diagnostic.

## biome-no-mock-own-modules
- **required-by**: testing, "Don't `vi.mock` your own modules".
- **why**: under `isolate: false` the first registered mock leaks into every later file.
- **detection**: `grep -lE 'no-mock-own-modules' biome.json biome.jsonc 2>/dev/null`
- **kind** lint-config · **mode** ASK · **questions**: workspace package scopes and path aliases that count as "own".
- **template**: `templates/biome-no-mock-own-modules/no-mock-own-modules.grit`
- **Adapt**: extend the regex with the repo's package names.
- **Where to place**: `biome-plugins/`, registered for `**/*.test.{ts,tsx}`.
- **How to implement**: answer, copy, register.
- **Usage**: `vi.mock("../orders/repo")` fails; pass a fake through the constructor.
- **Verify**: lint a probe test with `vi.mock("./x")`; expect one plugin diagnostic.

## biome-no-registry-outside-wiring
- **required-by**: aws-lambda-hono-sst, "Composition-root construction stays spelled out at each Lambda entry" (nothing else builds the container).
- **why**: constructing the DI container makes a file wiring, not application code.
- **detection**: `grep -lE 'no-registry-outside-wiring' biome.json biome.jsonc 2>/dev/null`
- **kind** lint-config · **mode** ASK · **questions**: container class name; which files are composition roots (entries, middleware).
- **template**: `templates/biome-no-registry-outside-wiring/no-registry-outside-wiring.grit`
- **Adapt**: class name regex.
- **Where to place**: `biome-plugins/`, registered for `src/**` minus the composition roots.
- **How to implement**: answer, copy, register with `!` exclusions for the roots.
- **Usage**: `new DependencyRegistry()` inside a handler fails lint.
- **Verify**: lint a probe file; expect one plugin diagnostic.

## test-providers
- **required-by**: storybook-and-i18n, "Check the preview config before adding a local Provider wrapper; register every new Context in the shared test/Storybook wrapper".
- **why**: Storybook and component tests need the same real-provider-with-fake-value stack.
- **detection**: `$G 'export (function|const) AllProviders|allProvidersDecorator' --include='*.tsx' .`
- **kind** wrapper · **mode** ASK
- **questions**: which app-wide providers exist (i18n, auth, router, tracking, currency, query); the i18n library; Storybook framework.
- **template**: `templates/test-providers/test-providers.tsx` (query provider plus slots).
- **Adapt**: add each provider at the `TODO(ask)`, nesting in production order.
- **Where to place**: default `src/testing/`; the folder Storybook's preview already imports from.
- **How to implement**: 1. List providers. 2. Copy. 3. In `.storybook/preview.ts` set `decorators: [allProvidersDecorator]`. 4. Use `AllProviders` as the Testing Library wrapper.
- **Usage**: `render(<Form />, { wrapper: AllProviders })`.
- **Verify**: `storybook build` or `vitest run <one ct test>`; no "must be used within the provider" error.

## glossary-module
- **required-by**: storybook-and-i18n, testing (copy assertions come verbatim from the glossary, never retyped).
- **why**: tests and components read one typed copy source; `satisfies Record<Type, string>` fails the build on a new member.
- **detection**: `$G 'satisfies Record<[A-Za-z]+, string>' --include='*.ts' .` and `find . -name 'glossary*' -not -path '*/node_modules/*'`
- **kind** config · **mode** ASK · **questions**: i18n library and file format (JSON namespaces vs typed TS const); module-glossary location; languages. No dedicated test-copy helper exists in the source repo: its tests import the glossary JSON directly.
- **template**: `templates/glossary-module/glossary.ts` + `glossary.test.ts`.
- **Adapt**: format and keys.
- **Where to place**: default module root `<module>/glossary.ts`; shared keys in the shared constants glossary.
- **How to implement**: 1. Decide format. 2. Copy per module. 3. Route all JSX literals through `t(glossary.…)`.
- **Usage**: `expect(screen.getByRole("button", { name: portfolioGlossary.cta.continue })).toBeEnabled();`
- **Verify**: `vitest run glossary`

## vitest-node-browser-split
- **required-by**: testing, "Node and browser-mode configs split by filename; each excludes the other's files".
- **status**: for repos that still use browser-mode CT; Plannix retired it, and new repos should not adopt it.
- **why**: otherwise the Node run fails on a missing `document` and the browser run re-runs Node tests.
- **detection**: `grep -lE '\*\.ct\.test\.tsx' vitest*.ts vitest.*.config.ts vite*.ts 2>/dev/null` (skip when the repo has no component tests).
- **kind** config · **mode** ASK · **questions**: browser provider and browser; CSS pipeline plugin; Storybook vitest plugin; task-runner cache inputs.
- **template**: `templates/vitest-node-browser-split/` (`vitest.config.ts`, `vitest.browser.config.ts`).
- **Adapt**: browser block at the `TODO(ask)`; add the shared root config to turbo `globalDependencies`.
- **Where to place**: package root of the app with components.
- **How to implement**: copy both; add scripts `test` (node) and `test:ct` (`vitest run -c vitest.browser.config.ts`).
- **Usage**: `Button.ct.test.tsx` runs only in the browser config; `price.test.ts` only in Node.
- **Verify**: `vitest run` and `vitest run -c vitest.browser.config.ts` each run only their own files.

## env-name-list
- **required-by**: aws-lambda-hono-sst, "A new env var is declared once in a central name list; validate at the composition root".
- **why**: one list feeds stack wiring, typings and cold-start validation.
- **detection**: `$G 'envVarNames' --include='*.ts' .`
- **kind** config · **mode** ASK · **questions**: IaC tool (SST, CDK, serverless); where stack code lives; how typings are generated.
- **template**: `templates/env-name-list/env-names.ts`
- **Adapt**: variable list.
- **Where to place**: default `infra/config/`; next to the stack definitions.
- **How to implement**: copy; import `envVarNames` in stacks; call `requireEnv` where the container is built.
- **Usage**: `const env = requireEnv(["TABLE_NAME"]); env("TABLE_NAME");`
- **Verify**: `tsc --noEmit`; remove one variable locally and confirm cold start throws the named error.

## lazy-secret
- **required-by**: aws-lambda-hono-sst, "Bind a secret only if every invocation reaches it; otherwise lazy-load".
- **why**: a bound-but-unset secret takes the whole Lambda down.
- **detection**: `$G 'getSecretLazy|createLazySecret' --include='*.ts' .`
- **kind** code-helper · **mode** ASK · **questions**: secret store (SSM, Secrets Manager, env); parameter path convention.
- **template**: `templates/lazy-secret/get-secret-lazy.ts` (+ `get-secret-lazy.test.ts`)
- **Adapt**: supply the fetcher.
- **Where to place**: default `src/shared/secrets/`.
- **How to implement**: copy; build one loader per rarely-used secret next to the client that needs it.
- **Usage**: `const getWebhookSecret = createLazySecret(() => ssm.get("/app/webhook")); await getWebhookSecret();`
- **Verify**: `tsc --noEmit && vitest run get-secret-lazy`
- **Verification status**: tested (vitest 5.0.5: single fetch for repeated and concurrent calls, lazy start, retry after a failed fetch) and type-checked (strict).

## notifier
- **required-by**: react-query-and-forms, "Use the app's shared toast helper; `onSuccess` and `onError` toasts are mandatory".
- **why**: a recordable port in front of the toast library.
- **detection**: `$G 'useToast|toast\.(success|error)|interface Notifier' --include='*.ts' --include='*.tsx' .`
- **kind** wrapper · **mode** ASK · **questions**: toast library (sonner, radix, custom); existing helper to adopt instead.
- **template**: `templates/notifier/notifier.ts` (+ `notifier.test.ts`)
- **Adapt**: implement over the toast library; expose via context.
- **Where to place**: default `src/shared/notifier/`.
- **How to implement**: if the repo already has a helper, skip and record its path; else copy and implement.
- **Usage**: `useMutation({ mutationFn, onSuccess: () => notifier.success(glossary.saved), onError: () => notifier.error(glossary.failed) })`
- **Verify**: `tsc --noEmit && vitest run notifier`
- **Verification status**: tested (vitest 5.0.5: `RecordingNotifier` records successes and errors separately) and type-checked (strict). Only the recording double exists; the toast-backed `Notifier` is a `TODO(ask)` and unverified.

## api-client-request
- **required-by**: aws-lambda-hono-sst/hono-routes, "A new endpoint ships with its API-client request in the same change".
- **why**: the collection stays in step with real mounts.
- **detection**: `find . \( -name '*.bru' -o -name '*.http' -o -name '*.hurl' \) -not -path '*/node_modules/*' | head -1`
- **kind** config · **mode** ASK · **questions**: client (Bruno, Hurl, `.http`, Postman); collection folder; base-URL and token variables.
- **template**: `templates/api-client-request/example-endpoint.http`
- **Adapt**: format and variables.
- **Where to place**: the collection folder mirroring the serving app.
- **How to implement**: pick format; copy a sibling request when one exists, else this template; include a dry-run variant for destructive endpoints.
- **Usage**: `POST {{baseUrl}}/orders/commands` with `{ "command": "create-order", "data": {…} }`.
- **Verify**: `find <collection> -newer <route file>` shows a request added with the route.

## pre-push-typecheck
- **required-by**: aws-lambda-hono-sst + CLAUDE.md type-check rule ("run the repo-root check, never per-package filters").
- **why**: a filtered or skipped check hides sibling-package breakage until CI.
- **detection**: `grep -lE 'check|typecheck|tsc' .husky/pre-push lefthook.yml .git/hooks/pre-push 2>/dev/null`
- **kind** config · **mode** ASK · **questions**: the repo's documented root check command; husky vs lefthook vs plain hook; accept a slow hook or use CI only.
- **template**: `templates/pre-push-typecheck/pre-push`
- **Adapt**: `CHECK_COMMAND`.
- **Where to place**: default `.husky/pre-push`; `lefthook.yml` or `.git/hooks/pre-push` otherwise.
- **How to implement**: copy, `chmod +x`, set the command; do not weaken an existing hook, append instead.
- **Usage**: `git push` runs the check first and aborts on failure.
- **Verify**: run `sh .husky/pre-push` bare and read the tool's own exit report (never through a pipe or a trailing echo).

## module-generator
- **kind** generator · **mode** ASK · **default path** `scripts/gen-module.ts` and `scripts/gen-module/` (templates, derive-names, file-plan, checklist, tests).
- **Rule:** new backend modules come from `pnpm gen:module`, never hand-written (skill `leo-ddd-fcis`).
- **Questions:** the import roots in `templates.ts` (`hono-apps/modules/...`, `px-const`, `be-utils`) and the target folder layout; adapt them once, then run the generator's own tests.
- **Install:** `python3 "$PLUGIN/scripts/leo-install.py" install module-generator`, then add `"gen:module": "pnpm exec tsx scripts/gen-module.ts"` to the root `package.json`.
- **Verify:** `pnpm exec vitest run scripts/gen-module`; a dry run of `pnpm gen:module demo-items --help` prints the derived names.

## es-module-generator
- **kind** generator · **mode** ASK · **requires** `module-generator` (it imports `gen-module/derive-names`; the installer installs it first).
- **Rule:** new event-sourced subdomains come from `pnpm gen:es-module`, never hand-written (skill `leo-ddd-fcis`).
- **Questions:** the import roots in the templates (`../../modules/...`, `_shared/apply-committed-event`, `wealth-db`) and the aggregate type registry the generator edits (`WealthSubdomain`).
- **Install:** `python3 "$PLUGIN/scripts/leo-install.py" install es-module-generator`, then add `"gen:es-module": "pnpm exec tsx scripts/gen-es-module.ts"` to the root `package.json`.
- **Verify:** `pnpm exec vitest run scripts/gen-es-module`; `pnpm gen:es-module checking-accounts --prefix chkacc --dry-run` prints the derived names.
