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
