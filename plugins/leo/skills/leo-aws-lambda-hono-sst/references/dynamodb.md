# DynamoDB

## Read paths
- **A point read stays a `GetItem`.** A key-condition `Query` has different cost and miss semantics. Use the query builder only for a read that filters on a non-key attribute.
- **Lists are key-condition `Query`, never `Scan`.** Design the partition key around the dominant access pattern (usually the owner id).
- **Set sort direction explicitly on every list.** Builders may default to descending; code assuming insertion order silently reverses.
- **Paginate to exhaustion.** A hand-rolled single `query()` reads short past 1MB, and a heal task fed by a short read skips the rest.
- **Audit pagination per read method, never per file.** A repo can loop its `Scan`s correctly (with a reassuring comment) while each `Query` issues one call and returns `Items` with no cursor loop. Grep `query(` / `scan(` call sites, read each for a `LastEvaluatedKey` loop, and never brief anyone that a bug class is absent without verifying per read. Worst when the result drives deletes (a short read leaves stale rows).
- **Filters are options on `list`**, backed by a filter expression (`list(userId, { include_deleted = false })`), not new `list_by_x` methods. Add a method only for a read the standard surface can't serve efficiently (GSI query, projection over thousands of rows) and say why in a one-line comment.
- A **composite sort key derived from inputs** is a separate `private readonly` assigned in the constructor body.

## Writes
- Partial updates use a generated update expression (`buildUpdateExpression(removeUndefinedDeep(item), { skipKey: "id" })`). Aliases are positional (`#f0`/`:v0`); slugging field names collapses long names sharing a prefix.
- Rows that must land together inside one module commit in ONE `TransactWriteItems` on that module's repo.
- Multi-table teardown of an aggregate belongs to the aggregate repo's `save` (children before parent so a crash leaves no orphans), not a leaf-repo `delete` override calling siblings.
- A write in module A that invalidates module B publishes a fact after its own write; B's idempotent listener re-reads state and decides. Never `await repoA.update(); await repoB.delete()`.
- Two deletes sharing tables but enforcing different invariants are separate mutations (`drop()` vs `healDelete()`), never one with a flag.

## Repository shape
- **Standard surface: `find` / `list` / `save`.** `find(userId, id, { include_deleted })` returns the entity or `undefined`; `list` returns every live one; `save` persists the aggregate. Methods return the entity the repo manages, never a row, ref or `<X>With<Y>` projection. `getById`/`safeGetById`/`safe_get` are legacy.
- **Compose the DB wrapper, never inherit persistence**: `constructor(private readonly deps: { db: Db })`. A base class made read semantics a property of the parent (an overridden `get` silently changed `safe_get`).
- **Row is the stored item including key attributes** (partition/sort/GSI keys), lives in the table file, never enters domain code. List its fields in full; never `Entity & { key }`. A serializer converts row to entity.
- **Stored shape differs from Row** (legacy/absent columns): declare `StoredXRow` as the normalizer's input.

## Read-boundary normalization
- **Read-boundary normalization and heal tasks** follow `leo-ddd-fcis` → `references/repositories.md`: reads reshape in memory, never persist.
- **Pure canonicalisation runs before the zod parse**, with one public entry method per read path; per-field remaps and `LEGACY_*_MAP` consts stay private.
- **`.nullable()` rejects an absent key** (`undefined` is not `null`). Widening a persisted read schema, even with a nullable field, needs a backfill in the normalizer or reads of old rows throw.
- **Writes never sanitize.** A write persists what the domain produced. Legacy rows are written back only by a separate heal task (off the repo interface), dry-run by default, reporting each heal once per run. Convergence is `healed: 0`.
- **Reads never call writes**; no loader doing `get_all()` -> detect-bad -> `repo.heal()`.
- **The repo owns no private `normalizeX`/`heal*`**; that shape work lives on the sanitizer class beside the table file. Legacy types and remap constants live with the sanitizer, not the entity/serializer/repo.
- **A heal never REMOVEs a ref it can't prove belongs to the row it deletes.** Keep `healDelete()` separate from the user-facing delete when the latter also clears refs or backfills children.
- **Delete a heal task** once a dry run is 0 everywhere and no live writer can recreate the shape. Seed fixtures and API-client request bodies are writers: grep them for the legacy keys and fix in the same change.
