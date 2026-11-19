---
name: leo-px-refactor-wealth-pillar
description: Use when refactoring a Plannix wealth pillar (liabilities, wrappers, real estate, holdings/dossiers, instruments) onto the entity + serializer + thin-repo + handlers shape that cash (pillar 1) and alternatives (pillar 2) established. Covers the target structure, the order that avoids rework, the traps that cost rounds, and the verification gates.
---

# Refactoring a wealth pillar

Two worked examples, and they differ on purpose:

- **cash** — PRs #3834, #3846. Partial updates, hard deletes, a connection aggregate.
  `apps/plannix-services/src/modules/cash/internal/`
- **alternatives** — PR #3853. Soft delete, full-row put, `Money` on the entity,
  entity-only module surface. `apps/plannix-services/src/modules/alternatives/internal/`

Alternatives is the smaller, cleaner read — start there, reach for cash when the
pillar has partial updates or an aggregate. This file is the summary; those trees
are the truth.

Per-pillar DAO inventory and blast radius: `.claude/plans/leo-pillar-entities-spec.md`.
**That spec predates the corrections below** — where they disagree, this file wins.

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

## Order

1. Entity + serializer + `static create`, with a unit test on the hydration defaults.
2. Repo down to its primitives; move what fails the test into handlers.
3. Re-point the module impl; it should only construct handlers and forward.
4. Flip the module surface to entities, then fix every consumer + fixture.
5. Read models: `.snapshot` access, `Money` returns, and move any method that
   depends on nothing but the entity onto the entity.
6. Run both gates, then the module-boundary test.

Doing 2 before 1 means `save` has no entity to save. Doing 5 before 4 means
re-editing the same read models twice.

## The traps (each cost a round)

### 1. A cleared field is silently not cleared

Only bites a repo doing **partial updates**. `buildUpdateExpression` emits SET
clauses only, so a serializer using conditional spread (`...(x != null && { key: x })`)
omits the key for a cleared field and the stored value survives the write. On cash
this left `connection_id` on a disconnected account, which a later teardown then
matched and deleted.

Two valid fixes — pick by how the pillar writes:

- **Full-row put** (alternatives): `db.raw.put` replaces the row, so an explicit
  `null` in `toDAO` is enough. Simplest; use it unless the pillar needs conditional
  or concurrent partial writes.
- **Partial update** (cash): serializer emits explicit `null`, and `save` splits
  nulls into a REMOVE clause. `modules/cash/internal/implementations/save-expression.ts`
  (`buildSaveExpression`) does this — it is currently **cash-local**, so copy it into
  the new pillar's `implementations/` or promote it to `_shared` in the same PR;
  don't cross-import from `modules/cash/internal/`.

Either way the serializer emits every nullable key explicitly, and says why in a
comment. **No test catches this unless the in-memory repo merges like Dynamo does** —
a fake whose `save` replaces the whole row models a put, not a partial update.

### 2. `Partial<Union>` and `Omit<Union, …>` do not distribute

`Omit<DAO, "id">` over a discriminated union collapses the discriminant, so
`is_connected` stops narrowing. Use a distributive conditional:

```ts
type AddInput = DAO extends infer Row
  ? Row extends DAO ? Omit<Row, "id" | "type"> & { id?: string } : never
  : never;
```

For the update path, the flattened row type (`<Pillar>Row` in `<pillar>.table.ts`)
is usually already the right shape — check before inventing one.

### 3. tsc will not catch a stale test fixture

A fixture supplying the old method name (`{ getConnection: vi.fn() }`) type-checks
through the module-typed field and fails at **runtime**. After any rename, run the
suite and grep the old name in `__tests__`. The entity-surface flip (step 4)
multiplies this: every fixture that returned a DAO literal now has to go through
the serializer.

### 4. The `.display` trap

A bare `money.display` with no argument list is a valid property reference, so
**tsc stays green while the wire ships a function**. Only a test catches it. Grep
`\.display[^(]` on the diff before committing.

Related: the conversion target is not always the display currency (rebalance
converts to `portfolio.currency`, a dossier row to `dossier.currency`) — read each
call site rather than assuming.

### 5. Never bulk find-replace a rename

Twice on cash a blind replace corrupted unrelated code — `custodian_id` →
`custodianId` inside a create-link payload that had nothing to do with the pillar,
needing a `git checkout` on four schema files. On this pass a regex rename also
caught struct-field *reads* on a struct that was deliberately being left alone.
Hand-edit, or drive an AST codemod off tsc diagnostics (`.claude/rules` § wide refactor).

## Gates

```bash
TURBO_FORCE=true pnpm -C <worktree> check          # 21/21 packages
cd <worktree>/apps/plannix-services && pnpm exec vitest run --config vitest.config.ts
```

Both from the worktree — Bash cwd reverts between calls, and a root-relative
`pnpm check` silently verifies the primary tree instead.

`module-boundary.test.ts` catches fixtures importing `internal/`; export what they
legitimately need from the module's `index.ts` (usually the entity + the serializer).

Before pushing, eyeball the diff for **balanced add/remove of `*_in_display_currency`
wire keys**. The refactor must not change the FE contract; an unbalanced count is
a wire change you did not intend.

## Scope per PR

One pillar per PR, and split the entity work from the repo/handler work into
separate commits — they review very differently. Cash took four commits and was
already at the edge of readable. Alternatives ran wider because the module-surface
flip dragged in every consumer's read models; if the Money conversion of a shared
read model is large, it is its own commit inside the same PR.
