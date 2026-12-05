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
