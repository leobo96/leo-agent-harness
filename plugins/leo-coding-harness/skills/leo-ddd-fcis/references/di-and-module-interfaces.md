# DI and module interfaces

## Composition
- **Constructor injection, no service locator** inside domain code. The composition root (a per-request registry of tokens, or plain wiring) is the only place that resolves dependencies; add a binding by declaring its token and a factory there.
- **Handlers depend on interfaces** (`IUserSettingsRepository`), not concrete classes.
- **A `.ch.ts` / `.qh.ts` handler is a CLASS taking dependencies in the constructor**, never an exported function with a `deps` argument: `export class XCommand { constructor(private readonly deps: XCommandDeps) {} async execute(input) {} }`, called as `new XCommand({...}).execute(input)`. A `run<Thing>(deps, arg)` function re-passes the whole dep object per call and gives partial application no home.
  - The entry method is `execute` for a command, `handle` for a query.
- **One `private readonly deps` parameter property**, never declare-then-assign. Name the type `<ClassName>Deps`, declared above the class. A field derived from inputs (a composite key) stays a separate `private readonly` assigned in the body; that is the one reason for a constructor body.
- **A handler never takes another handler as a dependency**, nor a factory that builds one. It is injected with repositories only (SKILL.md, DI and module interfaces): other modules' facts are read-only repos, and the current time is `now` on the input. A command that only looks something up to run a second command is one command: merge them. A query needing another query's result reads it through a composed view method. Tests then fake a one-method interface.

## What a module factory may be handed
Target shape: `createXModule({ db, otherModule: () => ... })`.
- **Other modules are legal deps** through their public `XModule` interface (never their repos or internals); **prefer asynchronous communication**: when the effect needs no answer now, publish a domain event and let the other module's listener react, and depend on a module synchronously only for a read the caller needs now. Except the identity/auth module: resolving the caller is the one lookup that stays in the route or glue, passed in as a parameter (or a resolver callback when the user set is only known inside the module).
- **A repo used by exactly one module is built inside that module's factory**, never injected. When two modules need the same rows, one owns the repo and the other consumes the owner's module.
- **No static config, env vars or secrets in a factory's argument list** (table names, price ids, stage strings). A repo gets its table name from its table spec via the db wrapper. Secrets stay inside the client or service that calls the vendor.
- **Depend on an integration's service, not its client.** A client used by one service is constructed in that service's constructor.
- **Nothing binds a user identity at construction.** No `userId` in a factory's args or a handler's constructor; it belongs on the method that acts on it, so one instance serves every user. Where the id is a partition key and must be repo state, the module memoizes one repo per user. Before adding a `userId` to a factory, check it is not already arriving through a method.
- **A module never runs another module's write.** A cross-module write is a side effect handled asynchronously (owner publishes, other reacts) when the user can wait; otherwise the route or a flow sequences module calls. Reading another module to validate input is fine. A designated process-manager module may be the standing exception.

## ONE public interface per module
`XModule` in `internal/<name>.module.ts`, re-exported from `index.ts`, is the whole surface.
- **No second exported type for a subset** (`*Port`, `*Reads`, `*Directory`). A consumer needing part writes `Pick<XModule, "a" | "b">` on its own dep field at the point of use.
- **A dep field is typed `Pick<XModule, ...>` whenever the consumer uses a strict subset.** Full `XModule` only when it reaches most of the surface or forwards to something that does.
- **One dep key per module**, named after it, never one key per slice of the same module.
- **A flow whose only dependency is one module belongs in that module** as a command exposed through one module method. Flows (route-level sequences shared by routes, listeners and glue) are for sequences across 2+ modules; they are handler classes calling module methods in order, with branching and compensation allowed, HTTP concerns not.
- **A module method is a read of aggregate state or a `Promise<void>` mutation, never both, never neither.**
  - A read returns the entity, its snapshot, or a list of them; not a derived projection or DTO (those live in composed views), not a repo, service or handler.
  - A mutation returns nothing (no record, id, count, events); a bare status union (`noop` or `done`) is allowed only when the caller must act on a refusal. One that hands back what it wrote is a read the caller makes next.
  - The interface holds methods only; nothing internal leaks through it.
  - Standing exemptions must each be named and justified so they cannot spread (e.g. a heal method returning its report).
- **A module impl composes its surface under a `Pick`**: `const reads: Pick<XModule, ...> = {...}` then `return { ...reads, ...rest }`. Keep the annotation; dropping it strips contextual typing and yields implicit-`any`.
- **A shared test mock satisfies the full interface.** Give unreached methods a `throw`, not a plausible stub. A mock of a repository (no `userId` param) is not a mock of the module.
- **Two entities in one module share the namespace**; where names collide the name carries the entity (`listHoldings`/`listDossierRows`) rather than `.holdings`/`.dossiers` sub-objects.
- **Renaming a module method: `tsc` will not catch a partial fixture** that supplies the old name through a cast. Run the suite and grep the old name in `__tests__`.

## Composed views
- **Cross-module reads live in `composed-views/<context>/`**, which consume modules through their root interfaces, never their repos. A module exposes state; the view shapes it. A `*.qh.ts` inside a module importing another module's root is misplaced.
- **A view is registered on the composition root and resolved by its route**; a module never takes read dependencies to build one, and a route never constructs a view inline. A module exposes the read primitives a view needs, never its repos.
- **Hub entries are lazy getters**, so touching one view does not resolve every module all views join.
- **Boundary guards under-report.** A guard matching only `*.qh.ts` root imports misses a cross-module dep reached through a loader. Name a view `<name>.qh.ts` and check its loader's imports by hand.

## Routes are thin glue
- **A route validates the body, reads identity off context, switches on the command discriminator, calls the module, returns the status shape.** Lookups, guard branches and dependency construction belong in the module method where they are unit-testable without HTTP. Smell: a route importing a domain constant or a `*.ch.ts` class.
