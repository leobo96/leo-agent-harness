## Target shape

```
modules/<pillar>/internal/
├── core/domain/<entity>.ts              ← state type + class + static create + mutators
├── core/domain/<entity>.serializer.ts   ← static class, fromDAO / toDAO
├── core/repos/<pillar>.repo.ts          ← 3-4 methods + the DAO type, entities in and out
├── core/commands/<verb>/<verb>.ch.ts    ← one per command, entry method `execute`
├── core/queries/<name>/<name>.qh.ts     ← only where there is real derivation
└── implementations/<pillar>.dynamoRepo.ts
```

### The module surface returns ENTITIES, not DAOs

This is the change with the largest blast radius, and the reason the PR is big:

```ts
export interface AlternativesModule {
  /** Live assets only — tombstoned ones never leave the module. */
  listAlternativeAssets(userId: string): Promise<AlternativeAsset[]>;
  findAlternativeAsset(userId: string, id: string): Promise<AlternativeAsset | undefined>;
  addAlternative(userId: string, input: AddAlternativeInput): Promise<void>;
  // …
}
```

Consequences, all of which you pay for in the same PR:

- **`index.ts` exports the entity AND the serializer.** The serializer is public
  purely so out-of-module test fixtures can build entities from DAO literals:
  `listAlternativeAssets: async () => mockDAOs.map((dao) => Serializer.fromDAO(dao))`.
  That fixture rewrite is most of the blast radius — budget for it.
- Loader bundle types change from `Required<XDAO>[]` to `XEntity[]`.
- Every `.qh.ts` reading `dao.field` becomes `entity.snapshot.field`.
- Commands return `Promise<void>`; the module is not a read-through cache.

### The repo is three or four primitives

```ts
export interface I<Pillar>Repository {
  get_all: (userId: string) => Promise<Entity[]>;
  find: (userId: string, id: string) => Promise<Entity | undefined>;
  save: (userId: string, entity: Entity) => Promise<Entity>;
  delete?: (userId: string, id: string) => Promise<Entity | undefined>;
}
```

**`delete` exists only where removal is a hard delete.** Where the pillar
tombstones (`deleted` flag), removal is `entity.delete()` + `save` — a command,
not a repo method. Alternatives ships three primitives and says so on the
interface. Don't add a fourth out of symmetry.

**The test for what belongs here: can the method be written without knowing what
the entity IS?** If it filters on a type-specific field, constructs a variant, or
cascades a delete, it is a handler, not a repo method.

No DAO crosses this boundary. `get`/`safe_get`/`safeGetById` are usually the same
call under three names — collapse to `find`. `put`/`update`/`edit` collapse to
`save`.

**The DAO type lives in the repo file**, next to the interface — it is the
persistence contract, and nothing outside `implementations/` + the serializer
should touch it.

Two things the repo legitimately does in memory:

- **Filter tombstones in `get_all`** — that is the repo's own invariant ("tombstoned
  rows never leave the repo"), not a read-model concern. Don't delete it.
- **Restamp `last_update` in `save`** (`entity.touch(new Date().toISOString())`).
  The repo owns the write timestamp, so no command ever restamps.

A `getAllX` that filters on a **domain** field (type, status, a date window) is a
read-model concern; delete it.

### The entity

- `#state` built ONCE in the constructor; `get snapshot()` returns a copy
  (`{ ...this.#state }`) so callers cannot mutate through it.
- **No getter that merely re-exposes a state field.** `get value() { return this.#state.value }`
  is a second spelling of `entity.snapshot.value` that drifts the moment the field
  moves. A getter earns its place only when it *derives* something the snapshot
  does not hold (`get ownedValue() { return this.snapshot.value.times(this.snapshot.ownershipPerc) }`),
  and it reads through `this.snapshot` like everyone else.
  (backend-guidelines § "Reads of an entity's state go through `.snapshot` only".)
- **Monetary state fields are `Money`, not `number` + sibling `currency`.** The DAO
  stays flat (`value: number` + `currency: Currency`); the serializer is the only
  place that flattens and rebuilds. An `edit` that may change either half rebuilds
  the whole `Money`:
  ```ts
  ...((fields.value != null || fields.currency != null) && {
    value: Money.create({
      value: fields.value ?? current.value,
      currency: fields.currency ?? current.currency,
    }),
  }),
  ```
- Legacy-optional DAO fields defaulted **in the entity/serializer**; state is
  `T | null`, never optional.
- A discriminator is a `readonly x = true as const` literal field on the class,
  not in the state, so `if (x.isFoo)` narrows before `.snapshot`.
- `static create(...)` takes domain values (camelCase input keys are fine even
  where the state is snake_case) and defaults id/timestamps.
- Mutators are named for the domain act (`edit`, `delete`, `touch`, `disconnect`,
  `refreshBalance`), return `void`, and go through one `private mutate()`.

### The serializer

Static class, `fromDAO` / `toDAO`. It is the ONLY DAO↔entity converter — no
`fromDAO` on the repo, the entity, or the aggregate (backend-guidelines § Pattern B).

**Every nullable field is emitted explicitly, never conditionally spread** — see
trap 1.

### Money in the read models

`modules/_shared/primitives/Money.ts`. The full rule set is canonical in
`.claude/rules/backend-guidelines.md` § ReadModel / FCIS ("A monetary read returns
`Money`") — read it there rather than from a copy. Pillar-procedure specifics:

- A read-model method returning an amount returns **`Money` and takes no
  `displayCurrency`**: `static value(item: Entity): Money { return item.snapshot.value }`.
  The `.qh.ts` calls `.display(rates, displayCurrency)` into the wire's
  `xxx` / `xxx_in_display_currency` sibling keys.
- **A domain total returns `Money`**, summed with `Money.totalInEur(amounts, rates)` —
  EUR is its real currency, because mixed-currency rows share no other.
  A `reduce` over `+`, or `.add()` across rows, is the bug this exists to stop
  (it silently added USD to EUR in `CostAnalysisReadModel`).
- **A bucket total that already took `displayCurrency` stays a bare `number`** —
  it sums post-`.display()` values, so there is no `Money` left to hold
  (`AlternativesGroup.total`). The codestyle "a sum has no source currency" rule
  governs the *wire*, not the read-model return.
- A ratio (`returnPerc`, `completionPerc`) takes `rates` but no currency, and
  returns a bare `number`.
- Each pillar that still hand-writes the EUR pivot (`1 / (rates.get(c) ?? 1)`)
  loses it here. Field-specific converters (`ownedValue`, `monthlyPayment`,
  `investedValue`) return `Money` too; `.times(share)` for an ownership slice.

### Handlers

Commands and queries take the **repos**, never `Pick<PillarModule, …>`. The module
constructs the handlers, so a handler depending on the module closes a cycle.

Where a handler needs a capability that is itself a handler (create, find-by-x,
cascade-delete), it composes that handler. **A command may call another command
when it mutates a list rather than a single entity** — that is the one legitimate
command→command call (`ResetAlternativesCommand` composes `RemoveAlternativeCommand`
over `get_all`).

A command that mutates one entity is always the same three lines: `find`, throw
`NotFoundError` on absent, mutate, `save`.

One command class per command, entry method `execute`. Two creation shapes means
two commands (`AddCheckingAccountCommand` + `AddSavingsAccountCommand`), not one
class with `checking()`/`savings()` methods.

Add a `.qh.ts` only where there is real derivation. A query handler per one-line
forward is ceremony — `listX: (userId) => repo.get_all(userId)` stays a forward
in the module impl.
