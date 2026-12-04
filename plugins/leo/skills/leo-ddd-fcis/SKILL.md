---
name: leo-ddd-fcis
description: Use when writing or reviewing backend TypeScript organised as DDD/CQRS modules with constructor DI - module folders and public index, aggregates and entities, serializers, repositories, command and query handlers, engines, module interfaces, or read-schema naming.
---

# DDD + CQRS + FCIS backend conventions

Assume TypeScript, one folder per module, constructor DI. Detail lives in `references/`; read the matching file before writing that kind of code.

## Module boundary and layout
Read `references/module-layout.md` before working on this topic.

## Aggregates, entities, serializers
Read `references/aggregates-entities-serializers.md` before working on this topic.

## Repositories
- **Standard surface is `find` / `list` / `save`.** `find` returns the entity or `null`; `list` returns live ones, soft-deleted only on request; every method returns the entity the repo manages.
- **`<X>Row` is the stored item, lists its own fields, never leaves `implementations/`.** The domain speaks entities or a suffix-less record from `core/domain/<entity>.entity.ts`.
- **Reads never write; writes never sanitize.** Legacy reshaping is a pure `normalizeOnRead`; write-back is a separate heal task, never an `IRepo` method.
- **A repo composes its db handle; it never inherits persistence, and never calls an engine.**
- Detail: `references/repositories.md`.
- **A module's `implementations/` holds only its own persistence, never an adapter wrapping another module or an external service.** Other modules' and services' facts are read in a composed view (or the wiring layer) and passed in as input, or read through the other module's public interface (`references/di-and-module-interfaces.md`); prefer an event for anything that needs no answer now.

## Third-party integrations
Adapter for a vendor (SDK, HTTP API, webhook): read `references/third-party-integrations.md` and the repo's `INTEGRATIONS_GUIDE.md` first.

## DI and module interfaces
- **Handlers are classes**: `constructor(private readonly deps: XDeps)`, `execute` (command) or `handle` (query). Never `run(deps, arg)` free functions, never one handler depending on another. A flow's inline deps take only `DependencyRegistry` entries (`registry.get("module_auth")`), never command instances; the flow builds the command it needs from those entries inside `execute`.
- **One public interface per module** (`XModule`); consumers narrow with `Pick<XModule, ...>`, one dep key per module. No `*Port` subset types.
- **A module method is a read of state or a `void` mutation, never both.** Projections joining modules, and any DTO built over one module's state, live in composed views.
- **No static config, env or user identity in a factory's args**; identity rides on the method (except a partition-key repo's constructor state).
- **Command and query handlers (application layer) are injected with repositories only** (the data access layer): another module's facts arrive through a read-only repository in `core/repos` or the other module's public interface, never a service or any other collaborator dep. The current time is not a dep either: it arrives as `now` on the command or query input, set by the route or endpoint. So the application layer depends on one kind of port.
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
- **A handler file holds the handler class and its types, never spare functions or constants around it.** Logic the steps need is a method of the entity, engine or value object (derivation math is an engine, `GiftProgressEngine`-style; shaping a read is inline, never a `project<X>` method); only a type may sit beside the class.
- **A write to one module's own data is that module's command, not a flow.** A module that needs another module's answer (auth email, billing) takes it as a lazy dep in its `create<X>Module` factory and exposes one method; a flow exists only for work that spans modules without owning one. Name the command for its effect on the module's data (`project-<what>`), never `backfill-`/`mark-`/`sync-`. A flow, when needed, follows the handler rules too: one aggregate per `execute`, load, pure decision, save, publish as private methods, no try/catch. A batch (backfill route, sweep) loops in the router, one `try/catch` per item, and collects `failed` outcomes into the response.
- **Never log in the application layer (handlers, flows), above all not once per loop item.** A sweep collects its failures as data and throws one error carrying the ids and error names (no person data); the wiring layer logs once. Logger port, levels and aggregate log: `leo-aws-lambda-hono-sst` (Lambda handlers).

## Before wiring or designing
Grep a repo's writers and other consumers before wiring it into a new read, trace data provenance before reusing another module's read model, and design from what the frontend caller sends: `references/design-evidence.md`.

## Schemas
- Zod conventions (Base/Read pair, nullable vs optional, command derivation): see the `leo-zod-schemas` skill. Enum and constant naming: `leo-typescript-core`.
- **A schema chunk shared by 2+ queries lives in `core/queries/_shared/<entity>.schema.ts`**, named for the entity, never imported sideways from a sibling query's file.
- **POST body schema is `*.body.schema.ts`; response is `*.schema.ts`**; `.command.` is reserved for mutations.
- **Zod only where something is parsed** (command union, query output). In prototype backends the internal shapes (entity, row, snapshot) are hand-declared types and a `z.infer` type stays in its edge file; entity schemas otherwise follow `leo-zod-schemas`.

## Refactoring an existing module
Read `references/refactor-module.md` (order, gates, scope per PR) and `references/refactor-target-shape.md` (surface, repo primitives, entity, `Money`, handlers) before moving a module onto this shape.
