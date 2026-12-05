# CQRS, FCIS, engines, schema naming

## Commands vs queries
- **Commands never return data.** They mutate and return `void` (or a bare status). Anything that reads or derives and returns a payload is a query: own `QueryHandler`, dedicated POST route taking the bare input (no `{ command, data }` wrapper). Smell: a `*Command` class returning `Promise<ResultData>`.
- **Named exception**: a command minting an external artifact the caller cannot re-read (a vendor-issued code) may return it. A route-level sequence needing an id reads it back through the module afterwards.
- **A shipped wire outlives reclassification.** If clients already send a data-returning operation on a command envelope, keep the route, body and response; the route's switch calls the read for that case.
- **One module method per command; the route switches on the discriminator.** The union is a `z.discriminatedUnion("command", ...)`. No `<context>.ch.ts` dispatcher class with a single `execute(command)`: it hides which commands exist behind a type lookup. A shared prologue or epilogue is a named private helper in the module impl, not a dispatcher.
- **The switch ends in an exhaustiveness guard**: `default: { const _exhaustive: never = body; throw ... }`, or a new command silently no-ops with 200. Verify by deleting a case and confirming the build fails.
- **A command's `execute` input is a minimal named-fields interface**, never the whole envelope or `z.infer<typeof schema>["data"]`. A local alias one hop from the envelope is the same anti-pattern. A field's own leaf type may be reused; don't hand-copy it. Exception: an adapter whose job is projecting the raw event into the envelope's shape.
- **Named exception to "queries never write": a read-through cache fill.** A query handler may load, build the aggregate and save it when the aggregate is derived data whose absence is only a miss; it still returns a snapshot, and it never seeds domain state on read.
- **No events or command bus until something needs them.**

## FCIS handler shape
- **Every handler is load -> (validate) -> business logic -> save -> (publish).** `execute`/`handle` reads as those steps and nothing else.
  - `load` (private): all IO reads, returns one bundle.
  - `validate` (private): sync over the bundle.
  - business logic: a pure call on the entity or engine.
  - `save`: the single write. `publish`: emit events after it.
  - A query is load -> (validate) -> derive; no save or publish.
- **Smells**: a read after a decision, a write before validation, IO inside the logic step, an `execute` that is branching and awaits.
- **Event handlers split in three:** a deletable Lambda entry (wrapper only), a pure static-method decisions class (envelope to write-intent) and a constructor-DI shell that loads and applies. Keep it uniform even for trivial decode-to-write handlers, so each piece stays deletable and testable.
- **A command reads, mutates, saves, nothing else**: `find` -> `entity.mutation(payload)` -> `save`. In prototype backends the mutation is a `void` in-place entity method; the handler never maps or filters a collection (production entities may return a fresh entity). A create branch is `Entity.create(...)` -> `save`. If a branch can't be written that way, the mutation is missing from the entity.
- **Loaders are IO shells** named `load<Thing>Bundle`.
- **Lay a handler's `execute` out as paragraphs split by one blank line:** load, guard (early throw), decision, save and publish; the steps then read at a glance. Never extract a destructured local used once; read it from the input where used.
- **A handler file holds the handler class and its types, never spare functions or constants around it.** Logic the steps need is a method of the entity, engine or value object (derivation math is an engine, `GiftProgressEngine`-style; shaping a read is inline, never a `project<X>` method); only a type may sit beside the class.
- **A write to one module's own data is that module's command, not a flow.** A module that needs another module's answer (auth email, billing) takes it as a lazy dep in its `create<X>Module` factory and exposes one method; a flow exists only for work that spans modules without owning one. Name the command for its effect on the module's data (`project-<what>`), never `backfill-`/`mark-`/`sync-`. A flow, when needed, follows the handler rules too: one aggregate per `execute`, load, pure decision, save, publish as private methods, no try/catch. A batch (backfill route, sweep) loops in the router, one `try/catch` per item, and collects `failed` outcomes into the response.

## Validation
- **A module's input validation lives in one static class**, `internal/core/<module>.validators.ts` (`XValidators.currency(...)`): no constructor, no state. Each method is sync and either returns a cue (or `null`) that the command collects into its error list, or throws the invalid-command error itself when the rule has no partner cues. No per-rule `*.validation.ts` files, no inline copies.
- **All validation is sync.** The caller fetches first and passes results in; a validator never awaits and takes no repo or module dep. Keep reads lazy where a rule runs conditionally so reads and error order match the checks. Smell: `static async` on a validators class.

## Engines
- **`<Name>Engine` is an `export class` of static methods in `<name>.engine.ts`**, pure and dependency-free, exposing composable primitives only (no `to<Endpoint>` methods, never a method named `project<X>`). All derivation lives in an engine or entity method, never inline in the handler. Default at the source; guards belong in the producing method.
- **An engine is for math** (totals, rates, projections, scores). A lookup or mapping (find a row, read a field, branch on null) is not an engine; inline it. Smell: an engine whose methods are `find`/`?.`/ternaries with no arithmetic.
- **A repo never calls an engine** (see the repositories reference listed in `SKILL.md`).
- **Engine methods take the minimum input the calculation needs** and own their domain's totals. A total takes just the slice it sums and composes intermediates internally. Cross-domain composition lives in ONE composer that delegates to the per-domain totals rather than re-summing; downstream consumers take the specific sub-results they read, never a monolithic "everything" aggregate. A total reused by 2+ callers gets a named method. Smell: a total taking the whole input object when it reads one field (it forces `as` casts in tests).
- **Engines return raw domain values, not display-scaled ones.** A rate is the 0-1 fraction; `x 100`, rounding and locale formatting live at the presentation boundary.
- **A monetary read returns a `Money` value (amount plus currency); the consumer names the currency at the edge** (`.display(rates, currency)`). A method never carries a currency in its name (`...InDisplayCurrency`) and never has paired twins per currency.
  - Total across rows with the pivoting helper (`Money.totalInEur`-style), never `+`/`.add()` across rows of mixed currency; `add` only for two amounts an invariant pins to one currency.
  - A ratio takes no currency and returns a bare number.
  - **Carve-out:** a calculator that only compares same-currency amounts stays on `number`; callers flatten at the boundary instead of pushing `Money` across a module edge.
  - **A read over a persisted `*_in_display_currency` column is not a carve-out:** it returns `Money` stamped with the currency the column is stored in, and the consumer names the currency at the wire. Stored shape and wire keys are unaffected.
  - Trimming and rounding are presentation, applied after `.display()`.
  - Watch the trap: `money.display` without `()` type-checks and ships a function. Grep `\.display[^(]` on the diff.
- **Static classes organise modules**: read models, value primitives and validators are static classes, not loose functions.

## Schema naming and placement
- **Under `core/queries/`: POST body = `*.body.schema.ts`** (not `.command.`, reserved for mutations); response = `*.schema.ts`. Schemas sit next to their handler.
- **A chunk shared by 2+ queries lives in `core/queries/_shared/<entity>.schema.ts`**, never in one query's file imported sideways by siblings. A query folder owns only its own response shape. Name the file after the entity (`live-event.schema.ts`), singular for one row. Per-query schemas compose it (`z.array(...)`, `.nullable()`, `.extend`, `.omit`). Applies to pagination envelopes and filter objects too.
- **A schema lives with the layer that owns its shape**, not a shared bucket. A read contract belongs in the `.qh.ts` that emits it; a projected sub-shape with the method that produces it. Test: if moving a schema would make a producer import from its consumer, it is in the wrong file.
- **Prototype backends: zod only where something is parsed.** Entity, row and snapshot are hand-declared types. **A `z.infer` type lives only in the edge file that owns the schema** (`.ch.ts`, `.qh.ts`); no repo, aggregate, read model or serializer consumes a schema-derived type. Derive the write payload as `Omit<Row, ...>` to keep schema and type from drifting without importing zod internally.
- Enum-from-const-array, inline single-use `z.enum`, shared chunks required and non-nullable: see `leo-typescript-core` and `leo-zod-schemas`.
