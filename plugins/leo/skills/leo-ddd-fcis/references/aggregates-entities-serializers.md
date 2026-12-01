# Aggregates, entities, serializers

## Aggregate and entity
- **Aggregate boundary**: what must be consistent together is one aggregate. Don't wrap a collection in an aggregate that adds no cross-member invariant; one row pairs with one entity and the command handler owns collection ops.
- **State is private; mutations are `void`** and record events inside the aggregate. Events dispatch after `repo.save()` so a failed write emits nothing.
- **Entities have identity and own their rules.** Derived state is a getter; mutation is a method.
- **`toSnapshot()` is the one name for handing state out**, on entities and aggregates alike. `fromRow`/`toRow` name the serializer's directions; a domain object never uses them.
  - No `hasX()`/`isY()`/`getZ()`, no computed read methods, no getter whose body is `return this.#state.<same-name>`.
  - A getter earns its place only by deriving something the snapshot lacks, and it reads through `this.toSnapshot()`.
  - A derivation a caller needs across records belongs to the layer composing records (read model), not a second read path on the entity.
- **`create` builds a NEW record from facts and mints its own id** (`<prefix>_${randomUUID()}`, e.g. `mp_`); it never takes an id and never rehydrates a stored row. Rehydrating from domain values in hand uses the public constructor.
- **No `<X>Factory` class.** The aggregate's `static create(...)`; command-side helpers are plain functions or inlined, never a single-purpose class.
- **Soft delete** via `markDeleted()`, filtered at read time by the repo. Exclude the flag from write-payload types so a form cannot set it.
- **Two delete paths enforcing different invariants are separate mutations** (`drop()` vs `healDelete()`), each recording what `save` must write. Never one mutation with a flag.
- **Multi-table teardown belongs on the aggregate repo's `save`**, children before parent. The leaf repo keeps only the single-row delete and must not override it to spread across sibling tables.
- **A domain mutator must not rebuild an entity through the serializer.** An entity method returns a fresh entity from domain values through its own constructor.
- **Domain objects carry no IO or hydration**: no `fromRow`/`fromRecord`/`load`/`hydrate` static taking a stored shape, and no seed data (`create()` returning fixtures).

## Serializer
- **The serializer is the ONLY row-to-domain converter**, in `implementations/<plural>.serializer.ts`. No `fromRow`/`toRow`/`toRecord`/`hydrate` on the repo, aggregate or entity. No serializer that only relays to another one; a module with no table of its own calls the owner's.
- **Exposes `fromRow` and `toRow`, nothing else.** A multi-row aggregate is `fromRow(...)` / `toRow(...): Row[]`; a second output a save needs rides in `toRow`'s result; a case a row can't build alone is a `fromRow` overload. Id parsing and ref building are static helpers in the table file beside the Row; a helper only the serializer calls is module-private.
- **`fromRow` returns the aggregate/entity and `toRow` takes it** - never an intermediate state the repo then wraps. Extra inputs (key, timestamp) are trailing args.
- **Name every Row field on both sides.** Never `return entity.toSnapshot()`, never a spread. The snapshot and the Row coincide today by accident; a pass-through silently persists whatever the entity starts holding and silently stops persisting a field the Row gains. Listing fields turns a Row change into a compile error at the one place that owns it.
  - Optional Row fields use conditional spread, `...(state.x != null && { x: state.x })`.
  - Exception: a raw-record pass-through for a table that must round-trip undeclared attributes may spread, with a one-line comment saying so.
- **`core/` never calls a serializer.** The repo hands it the built entity. Row types live in the table file, never exported from the serializer.
- **`fromRow` must really convert.** A body that is a one-line forward to `Aggregate.create(row)` is a relay; build the entities in the serializer.

## Read models and value primitives
- **Static classes**, every method `static`, inputs as params, no instance state.
- **Read-model methods take entities, not rows**, and read state via `toSnapshot()`. Never type a parameter as an alias indexed off another layer's snapshot.
- **Prototype backends: a projection with no shared derivation is inlined in the query handler** (production rule: all derivation lives in an engine or entity method), annotated by the schema-derived type, so the schema is the only declaration of the shape.
- **A projection that spreads the stored shape leaks every stored-only field** (`deleted`, audit stamps). Drop them at the spread and assert `Object.keys` in a test; tsc will not catch excess properties through a spread.
- **Reader layers stay faithful; mappers prune.** A layer that reads a source surfaces every field and kind it has; the consumer picks its subset. Derive element types from the source union (`Extract<Source, { kind: K }>`).

## Write payloads (prototype backends)
- **A write payload is a narrowing of the entity**, never the entity a widening of the payload (`entitySchema.omit({ id: true })`, not `.extend()` of a payload).
- **A payload names only what the store can't resolve itself.** An owner/root id the backend reads from its own tables does not belong on the wire.
- **A field the form produces per entity rides inside the payload object**, nullable where unused, not hoisted to a sibling key.
- **An amend carries only what changed** (`.partial()`); the entity merges onto stored state.
- **The boundary validates; the handler trusts.** `handle(command)` takes an already-parsed command; `.parse` happens where the request body is validated.

## Aggregates, entities, serializers (moved from SKILL.md)

- **The aggregate owns all state (private).** Mutators are `void` and record events; events dispatch after `repo.save()`.
- **State leaves an entity only via `toSnapshot()`.** No `hasX()`/`getZ()` accessors, no getter re-exposing a field. A getter exists only to derive something the snapshot lacks.
- **The serializer is the only row-to-domain converter**, exposing `fromRow` and `toRow` only, both naming every Row field (no spread, no `return entity.toSnapshot()`). `core/` never calls it.
- **An aggregate is built by its own `static create(...)`** (mints a prefixed id); no `<X>Factory`. Rehydrating goes through the constructor.
- Detail: `references/aggregates-entities-serializers.md`.
- **Model an identity-less domain concept as an immutable value object, not a bare primitive.** Equal by value (`equals()`), no id, no setters; a "change" returns a new instance.
- **A value object validates itself at construction and is never invalid.** A private constructor plus `static create(...)` throws or returns a result on bad input, so no caller re-checks it.
- **Keep a value object small, single-concept and side-effect free.** Behavior is pure methods on its own data (`add`, `isBefore`, `format`); no I/O, clock, DI or other-module calls, since it must stay trivially testable.
- **Parse raw input into value objects once, at the boundary (handler or route), and pass the typed object inward.** Core code never takes the primitive again, so validation is not repeated.
- **A value object crosses the persistence edge only through the serializer** (`toRow` writes its primitive, `fromRow` rehydrates it); `toSnapshot()` and events carry primitives, never VO instances.
- **Prefer a value object to a free helper function when the logic belongs to one domain concept.** `Instant.plusDays(n)` over `addDays(iso, n)`: the rule then lives with the data and is found by autocomplete; keep a function only for logic spanning several concepts.
- **Do not export a helper folded into a value object:** its non-validating variants (`normalize`, `dedupKeyOf`) are statics on the class, so callers reach the logic through the VO only.
