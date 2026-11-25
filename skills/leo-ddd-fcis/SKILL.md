---
name: leo-ddd-fcis
description: Use when writing or reviewing backend TypeScript organised as DDD/CQRS modules with constructor DI - module folders and public index, aggregates and entities, serializers, repositories, command and query handlers, engines, module interfaces, or read-schema naming.
---

# DDD + CQRS + FCIS backend conventions

Assume TypeScript, one folder per module, constructor DI. Detail lives in `references/`; read the matching file before writing that kind of code.

## Module boundary and layout
- **A module is `modules/<plural>/index.ts` + `internal/`.** `index.ts` is the only door (its export list, like `package.json` `exports`); everything else is under `internal/`, and a cross-module import names the bare module root.
- **Never re-export an imported symbol** except in a module's own `index.ts`. No `_public/`, no `*.dto.ts`, no ad-hoc barrels. A type lives in the file that owns it; `index.ts` re-exports it outward.
- **File name carries its kind**, kebab-case: `.engine.ts`, `.ch.ts`, `.qh.ts`, `.schema.ts`, `.aggregate.ts`, `.entity.ts`, `.repo.ts`, `.table.ts`, `.serializer.ts`. Never PascalCase class-named files.
- **Modules, folders and repositories are plural; what they hold is singular.** The module follows its aggregate: name the aggregate first, the module is its plural (`PortfolioProduct` -> `portfolio-products/`, `IPortfolioProductsRepository`); if they don't pluralise to each other, one is misnamed, so fix it before the PR. Tests live in `__tests__/` beside their subject and mirror its name, kind included.
- Layout and placement rules: `references/module-layout.md`.
- **A file named for a class matches that class.** `WealthDates` lives in `wealth-dates.ts` (kebab-case of the main class); rename the file with the class, since a mismatch hides the symbol from search.
- **Test-only in-memory repos, mocks and fixtures live in `internal/testing/`**, never in `implementations/` or `__fixtures__/`; an in-memory repo that production or a prototype's runtime uses stays an implementation, so `implementations/` holds only what ships.
- **Name a command or module method for the domain concept, never for another module's feature.** `grantCredit`, not `grantGiftPackCredit`: the callee stays generic and never learns about its callers.

## Aggregates, entities, serializers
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

## Repositories
- **Standard surface is `find` / `list` / `save`.** `find` returns the entity or `undefined`; `list` returns live ones, soft-deleted only on request; every method returns the entity the repo manages.
- **`<X>Row` is the stored item, lists its own fields, never leaves `implementations/`.** The domain speaks entities or a suffix-less record from `core/domain/<entity>.entity.ts`.
- **Reads never write; writes never sanitize.** Legacy reshaping is a pure `normalizeOnRead`; write-back is a separate heal task, never an `IRepo` method.
- **A repo composes its db handle; it never inherits persistence, and never calls an engine.**
- Detail: `references/repositories.md`.
- **A module's `implementations/` holds only its own persistence, never an adapter wrapping another module or an external service.** Other modules' and services' facts are read in a composed view (or the wiring layer) and passed in as input, so the module keeps no dependency on them.

## DI and module interfaces
- **Handlers are classes**: `constructor(private readonly deps: XDeps)`, `execute` (command) or `handle` (query). Never `run(deps, arg)` free functions, never one handler depending on another.
- **One public interface per module** (`XModule`); consumers narrow with `Pick<XModule, ...>`, one dep key per module. No `*Port` subset types.
- **A module method is a read of state or a `void` mutation, never both.** Projections joining modules, and any DTO built over one module's state, live in composed views.
- **No static config, env or user identity in a factory's args**; identity rides on the method (except a partition-key repo's constructor state).
- **Command and query handlers (application layer) are injected with repositories only** (the data access layer): another module's facts are read-only repositories in `core/repos`, never a service or any other collaborator dep. The current time is not a dep either: it arrives as `now` on the command or query input, set by the route or endpoint. So the application layer depends on one kind of port.
- Detail: `references/di-and-module-interfaces.md`.
- **Removing an aggregate other modules reference emits a domain event; a listener in the referencing module clears the reference.** The remove handler never calls across modules, and the idempotent listener survives redelivery.
- **A side effect on another module (email, analytics, a credit grant) is an event effect or a cron step, not a module dependency.** The command publishes a fact (ids only); keep a read port only when its answer decides the synchronous outcome.
- **Track an analytics event through a feature tracking port and adapter outside the module (`analytics/<feature>/`), fired by a listener effect.** One typed method per event, a fixed insert id per business fact, `occurredAt` as the event time, ids only in properties, and a best-effort adapter that logs without person data and never throws.

## CQRS and FCIS
- **Commands never return data**; data-returning operations are queries with their own handler and route.
- **Every handler is load -> (validate) -> business logic -> save -> (publish), each step its own private method (`load`, `validate`, `save`, `publish`) beside `execute`/`handle`.** The methods are always present, left out only when the handler genuinely has no such step (a named step is not a wrapper); validation is sync over fetched data; any other method is logic that belongs on the entity, engine or value object.
- **Engines are static classes of pure math**; lookups and mappings are not engines. Return raw domain values; scaling and formatting are presentation.
- **Per-command folder** `core/commands/<name>/<name>.ch.ts`, one class each; the route switches on the discriminator into named module methods, ending with an exhaustiveness guard.
- **Name commands and queries as use cases in the product's own words (screaming architecture).** Someone new to the codebase must grasp the processes by reading the `commands/` and `queries/` folder names alone (`buy-gift-pack`, `give-roadmap-to-friend-by-email`), never a CRUD or technical verb (`get`, `handle`, `process`, `update`, `manage`), a storage noun or a page name. Length is fine: 4-5 words (`see-gift-waiting-for-friend`) beat a short name that hides the use case.
- Detail: `references/cqrs-and-fcis.md`.
- **No try/catch in application or domain code: errors propagate and are caught once in the wiring layer (router, listener, cron entry).** The wiring layer maps, reports and isolates per item (one aggregate error), so handlers stay pure and no failure is swallowed in the middle.
- **A no-op is decided inside the command, not by a pre-check in the effect or route.** The handler returns the `noop` outcome itself, so every caller gets the same guard and the wiring stays a one-line call.
- **An adapter fetches and maps; a rule over the fetched facts is a pure function in `core/domain`.** What counts as a paid plan or a first-year window is decided there and called by the adapter or view, so it is testable without I/O.
- **Optimistic-lock retry belongs to the wiring layer.** A handler lets `ConcurrentUpdateError` propagate; listener redelivery or the cron rerun replays the whole load-decide-save.
- **An expected business refusal is a returned status (`Result` or a string union) that the wiring maps and logs.** A handler throws only for broken invariants and infrastructure failures, and never logs.
- **A port whose answer depends on time takes `now` as a required parameter.** An adapter never defaults it to the clock, so the answer is reproducible.
- **A mutator never mints randomness.** A token or id a mutation needs is generated in the handler and passed in; only `static create` mints its own id.
- **No `process.env` in `core/`.** Stage, flags and config are read by the wiring layer or the adapter that needs them (the event publisher stamps the stage), never by a handler, entity or engine.
- **Every command handler is load a bundle, then a pure decision, then save and publish.** `execute` reads as those three visible steps: all facts are read up front into one bundle, entity/engine/VO methods decide without I/O, then one save and the publish; no read after a decision, no write before validation.
- **Every query handler is load a bundle, then a pure projection, then return.** All facts are read up front into one bundle and the shaping, filtering and derivation is a pure function over it (no read after a decision, no I/O or logging in the projection); the same shape as a command minus save and publish.
- **Lay a handler's `execute` out as paragraphs split by one blank line:** load, guard (early throw), decision, save and publish; the steps then read at a glance. Never extract a destructured local used once; read it from the input where used.
- **A handler file holds the handler class and its types, never spare functions or constants around it.** Logic the steps need is a method of the entity, engine or value object (a read's projection is an engine, `GiftProgressEngine`-style); only a type may sit beside the class.
- **Never log in the application layer (handlers, flows), above all not once per loop item.** A sweep collects its failures as data and throws one error carrying the ids and error names (no person data); the wiring layer (router, listener, cron entry) logs once.

## Before wiring or designing (`references/design-evidence.md`)
- **Grep an existing repo's writers and other consumers before wiring it into a new read**; zero consumers means orphaned scaffolding.
- **Trace data provenance before reusing another module's read model**, and **design flows from what the frontend caller actually sends**, not from permissive schema fields.

## Schemas
- Zod conventions (Base/Read pair, nullable vs optional, command derivation): see the `leo-zod-schemas` skill. Enum and constant naming: `leo-typescript-core`.
- **A schema chunk shared by 2+ queries lives in `core/queries/_shared/<entity>.schema.ts`**, named for the entity, never imported sideways from a sibling query's file.
- **POST body schema is `*.body.schema.ts`; response is `*.schema.ts`**; `.command.` is reserved for mutations.
- **Zod only where something is parsed** (command union, query output). Internal shapes (entity, row, snapshot) are hand-declared types; a `z.infer` type stays in its edge file.
