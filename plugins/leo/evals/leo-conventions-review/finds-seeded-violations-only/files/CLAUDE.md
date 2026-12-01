# Conventions
- No re-exports: import from the source at each call site; never `export { x } from`.
- Write-side schemas (commands, forms) use `.optional()`, never `.nullable()`.
- New entity ids are named `id`, never `uuid`.
