# Speeding up monorepo `tsc`

First find which command is slow: time the app's own `tsc --noEmit` against the root turbo `check`. A slow framework build line is often the root task, not the app's own compile; attack turbo concurrency, per-package configs and pre-existing type errors, not the app tsconfig.

## What works
- **Per-symbol `package.json` `exports` when a barrel mixes front-end-safe and back-end-only code.** Consumers of the barrel pay the check cost of the back-end-only types (a vendor SDK's whole `.d.ts` tree) even with `import type` and zero runtime use. Find dominating deps with `tsc --noEmit --listFiles | grep node_modules/.pnpm`, trace the chain with `pnpm why <dep>`, and add narrow kebab-case entries (`"pkg/logger"`) when a consumer uses a handful of symbols. Measured: about -24% cold.
- **Flatten SUB-barrels (`export * from "./x"` to `export { Foo, type FooProps } from "./x"`)**, ranked by barrels x consumer import sites. `export *` forces TS to include every barreled file eagerly; named re-exports resolve lazily and the import API is unchanged. Measured: about -69% cold on the main app. The root check catches missing symbols (TS2305). Skip packages with under ~100 consumer import sites.

## What regresses
- **Never flatten a package ROOT `index.ts`.** TS materializes every named symbol when a consumer first touches the package (7.7s to 25.3s measured). Flatten sub-barrels; leave roots as `export *`.
- **No TypeScript project references for a single app.** The app's solo `tsc` was already fast with `incremental: true`; wiring references regressed it (more `.tsbuildinfo` files than the cache saves, `composite` forces `.d.ts` emit, cross-package resolution goes through emitted declarations). Agents also "suppress noise" by excluding stories and tests from referenced packages: silent coverage loss disguised as speed.
- **Do not detach a large type from `z.infer<z.discriminatedUnion(...)>`.** A tuple derivation plus hand-built intersection left wall-clock unchanged while moving the cost onto consumer files (one went 285ms to 5.3s). Real options: a CI `tsbuildinfo` cache (biggest lever, no code change), splitting the union per domain, or living with it.

## Measuring
- Use raw `tsc --noEmit` (e.g. `pnpm exec tsc --noEmit`), 10 cold iterations after a discarded warmup, and report the median (laptop noise is large). Filtered runs hit the turbo cache.
