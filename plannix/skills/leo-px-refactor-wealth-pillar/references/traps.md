# The traps (each cost a round)

Moved out of `SKILL.md` unchanged; read it before writing the entity, serializer or handlers.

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
