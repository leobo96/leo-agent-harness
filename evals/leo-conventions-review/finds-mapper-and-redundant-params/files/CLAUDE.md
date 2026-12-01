# Conventions
- No re-exports: import from the source at each call site; never `export { x } from`.
- Write-side schemas (commands, forms) use `.optional()`, never `.nullable()`.
- New entity ids are named `id`, never `uuid`.
- Inline single-use mappers: a mapper function with exactly one call site is inlined at that site.
- No redundant params: do not pass several fields of one object that is already in scope; pass the object.
