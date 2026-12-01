# Repositories: Row, record, entity

## Types
- **`<X>Row` = the stored item including key attributes**, in `implementations/<plural>.table.ts`. It never enters `core/`, a module's public interface, a command, a composed view, a flow, a listener or a domain test. Everything outside the repo handles the entity.
- **`core/repos` speaks the aggregate/entity or a suffix-less record** (`SurveyResponse`; `...Record` on a collision), declared from scratch in `core/domain/<entity>.entity.ts`, never in `core/repos`. No `DAO` type, no `fromDAO`/`toDAO`. Default at the repo read boundary, not in consumers.
- **`<X>Row` lists its own fields**, never `<X> & { key: string }`, an alias, or a generic intersecting the record. The Row is the table's contract; the serializer is the one place a divergence is handled. A Row may import value types (shared constants, enums) but never the record it mirrors. Smell: a `*.table.ts` importing the record type.
- **`Stored<X>Row` = what may be in the table when it differs from `<X>Row`** (legacy or absent columns): the sanitizer's input, declared in the table file. Derive it from the Row (`Omit<XRow, ...> & {...}`) since the delta is the point. No normalizing sanitizer means no Stored type. A keyless normalized shape is `<X>Fields = Omit<XRow, keys>`.
- **A client-side input type is named for what it is** (`PolicyInput`); reserve `*Row` for the stored item. A repo method's input type is derived from the record in the repo file (`Omit<X, "id">`, `Partial<X>`), without importing zod.

## Standard surface
- **`find` / `list` / `save`.**
  - `find(userId, id, { include_deleted = false })` returns the entity or `undefined`; the consumer decides what a miss means.
  - `list(userId, { include_deleted = false })` returns every live one.
  - `save` persists the aggregate.
- **Inside an existing interface, a new method matches its siblings' naming** (e.g. snake_case) rather than importing another file's convention mid-interface; if genuinely ambiguous, ask. New repos use the standard surface above.
- **Every method returns the entity the repo manages**, never a ref, row or `<X>With<Y>` projection. Attributes a consumer needs go on the entity.
- **Filtering goes into `list` options**, not a new `list_by_x` method. Add another method only for a read the standard ones cannot serve efficiently, with a one-line comment saying why.
- **Bulk writes (`detach_from_*`, `delete_all_*`) are aggregate mutations persisted through `save`**, not repo methods.
- Repo naming: interface `core/repos/<name>.repo.ts`; implementations `<name>.dynamoRepo.ts` / `<name>.inMemoryRepo.ts` in `implementations/` (class PascalCase, file kebab). An in-memory repo is also a legitimate production implementation for data with no table yet.
- **A repo composes its db handle**: `constructor(private readonly deps: { db: Db })`. Never inherit persistence from a base class; inheritance makes read semantics a hidden property of the parent.
- **A repo never calls an engine.** A repo is IO: load, cache, save, guard a bad response shape. Deriving from what it returns is the caller's engine call (handler or a facade composing repo + engine). A repo method answering a domain question (`tutorOf`) rather than returning rows is the smell.
- **An engine call inside `*.repo.ts` hides the derivation from the handler's FCIS steps** and makes the engine untestable without a fake store.

## Reads and legacy shapes
- **A read that misses returns in-memory defaults and persists nothing.** No `get_or_seed_*`: the row is created lazily by the first mutation that writes real data, and a partial update upserts on a missing key, so a pre-emptive seed-read is usually unnecessary. Fixing a legacy or corrupt EXISTING row stays the heal task's job.
- **Repo reads never write; write paths never sanitize.** A read applies pure `normalizeOnRead` in memory and persists nothing. A write persists what the domain produced; legacy rows are written back only by a heal task. Otherwise GETs become non-idempotent and race writers, and a write-side fix hides which rows are legacy and double-applies on re-save.
- **All read-boundary reconciliation lives on a static `<Domain>Sanitizer`**: defaulting an absent legacy column, renames, upcasts, enum remaps. Pure methods (`normalizeOnRead(stored): <X>Row`, no IO) live in the table file; a healer that needs IO lives in a parallel `<name>.sanitizer.ts` so IO never reaches the file every serializer imports. The repo owns no private normalize/heal helper.
- **Canonicalisation runs before the zod parse.** Static value-in/value-out remaps (legacy enums, renamed fields, null-backfills, percent rescales) run before `safeParse`/`parse` or row projection. One public entry per read path (`canonicaliseLegacyFact`); per-field remaps and `LEGACY_*_MAP` consts stay private to the sanitizer.
- **Widening a persisted read schema needs a backfill:** the rule and the reason are in `leo-aws-lambda-hono-sst` → `references/dynamodb.md`.
- **Legacy types and constants live with the sanitizer that consumes them**, never in the repo, serializer or entity. `Stored<X>Row` stays in the table file so the table never imports a sanitizer.
- **A heal never REMOVEs a ref it can't prove belongs to the row it is deleting.** A heal that deletes must not reuse the user-facing delete when that also clears refs or backfills children the heal must leave alone (data-loss guard).
- **Write-back is a heal task, never a read side effect.** It runs behind a module method (`healStoredRows(scope)`), kept off the `IRepo` interface so no implementer carries an auxiliary method. A loader that does list -> detect-bad -> `repo.heal(ids)` is the anti-pattern. Before adding a heal task, or when one looks idle, dry-run it per environment: a task at 0 everywhere with no live writer that can recreate the shape is deleted, not kept. Seeds and request fixtures are writers; grep them for the legacy keys.
- **A cross-module side effect is a published fact the other module reacts to.** Module A writes only its own row and publishes after the write; B's listener re-reads current state, decides, is idempotent, and rethrows for redelivery. Never `await repoA.update(); await repoB.delete()` in one command: a non-atomic two-write with a leak window that couples A to B's storage. Rows that must land together inside one module commit in one transaction on that module's repo.
