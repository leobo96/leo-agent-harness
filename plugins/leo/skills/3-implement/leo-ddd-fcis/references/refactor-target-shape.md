# Target shape of a refactored module

Read with `refactor-module.md` (the order and gates). Folder layout is `module-layout.md`; entity, serializer and repository rules are in `aggregates-entities-serializers.md` and `repositories.md`. This file holds what a refactor decides on top of them.

## The module surface returns entities (in-process)
This is the change with the largest blast radius, and the reason the PR is big. Across a serialisation boundary the surface returns snapshots instead (`leo-tanstack-router` → `start-server-functions.md`).
- **The public index exports the entity and the serializer.** The serializer is public only so out-of-module test fixtures can build entities from row literals; that fixture rewrite is most of the blast radius, so budget for it.
- Loader bundle types change from the row type to the entity; every query handler reading `row.field` becomes `entity.toSnapshot().field`.
- Commands return `Promise<void>`; the module is not a read-through cache.
- A `find` returns `Entity | null` on a miss (`leo-typescript-core`).

## The repo is three or four primitives
`get_all`, `find`, `save`, and `delete` only where removal is a hard delete. Where the aggregate tombstones, removal is `entity.delete()` plus `save`: a command, not a repo method. Do not add a fourth out of symmetry.
- **Test for what belongs in a repo:** can the method be written without knowing what the entity IS? If it filters on a type-specific field, constructs a variant or cascades a delete, it is a handler.
- No row crosses the boundary. `get`/`safe_get`/`getById` are usually one call under three names: collapse to `find`; `put`/`update`/`edit` collapse to `save`.
- The row type lives in the repo file, next to the interface: it is the persistence contract, and only `implementations/` and the serializer touch it.
- The repo legitimately does two things in memory: **filter tombstones in `get_all`** (its own invariant) and **restamp the update timestamp in `save`**, so no command ever restamps. A `getAllX` that filters on a domain field (type, status, a date window) is a read-model concern: delete it.

## The entity
- State is built once in the constructor; `toSnapshot()` returns a copy so callers cannot mutate through it.
- **Monetary state fields are `Money`, not a number plus a sibling currency.** The row stays flat (value and currency); the serializer is the only place that flattens and rebuilds. An `edit` that may change either half rebuilds the whole `Money` from the new and the current halves.
- Legacy-optional row fields are defaulted in the entity or serializer; state is `T | null`, never optional.
- A discriminator is a `readonly x = true as const` field on the class, not in the state, so `if (x.isFoo)` narrows before `toSnapshot()`.
- `static create(...)` takes domain values and defaults id and timestamps. Mutators are named for the domain act (`edit`, `delete`, `touch`), return `void` and go through one `private mutate()`.
- The serializer emits every nullable field explicitly, never a conditional spread.

## Money in read models
The full rule set is the repo's `Conventions skill` ("a monetary read returns `Money`"); read it there. A refactor decides:
- A read-model method returning an amount returns `Money` and takes no display currency; the query handler calls `.display(rates, displayCurrency)` into the wire's sibling keys.
- A domain total returns `Money`, summed with the shared total helper in the pivot currency: a `reduce` over `+` or `.add()` across rows silently mixes currencies.
- A bucket total that already took the display currency stays a bare `number` (nothing left to hold a `Money`). A ratio takes `rates` but no currency and returns a bare `number`.
- Hand-written pivot conversions (`1 / (rates.get(c) ?? 1)`) are removed; field converters return `Money` too, `.times(share)` for a slice.

## Handlers
- Commands and queries take the repos, never `Pick<TheModule, …>`: the module constructs the handlers, so a handler depending on the module closes a cycle.
- A handler needing a capability that is itself a handler (create, find-by-x, cascade-delete) composes that handler. **A command may call another command only when it mutates a list rather than one entity** (a reset composing a remove over `get_all`).
- A command that mutates one entity is always: `find`, throw not-found on absent, mutate, `save`.
- One command class per command, entry method `execute`. Two creation shapes mean two commands, not one class with `checking()`/`savings()` methods.
- Add a query handler only where there is real derivation; a one-line forward (`list: (id) => repo.get_all(id)`) stays a forward in the module implementation.
