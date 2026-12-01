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
