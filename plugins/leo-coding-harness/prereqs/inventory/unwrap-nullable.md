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
