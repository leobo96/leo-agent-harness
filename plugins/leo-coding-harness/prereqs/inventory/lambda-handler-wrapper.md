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
