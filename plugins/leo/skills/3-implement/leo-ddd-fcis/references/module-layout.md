# Module layout and placement

## Canonical tree
Every module uses this tree from day one, whatever its DI style or whether it has an aggregate. Scaffold new modules with the project generator when one exists; hand-writing drifts.

```
modules/<plural>/
├── index.ts                    # the only cross-module entry
└── internal/
    ├── <name>.module.ts        # XModule interface
    ├── <name>.module.impl.ts   # createXModule factory (composition root reaches this)
    ├── core/
    │   ├── commands/<cmd>/<cmd>.ch.ts (+ schema, __tests__/)
    │   ├── queries/<q>/<q>.qh.ts (+ schema, __tests__/), queries/_shared/
    │   ├── engine/             # <name>.engine.ts static classes of pure math
    │   ├── events/             # envelope schemas + emitters
    │   ├── constants/          # static lookup tables the server owns
    │   ├── repos/              # *.repo.ts interfaces + ports core calls
    │   ├── domain/             # <entity>.entity.ts, aggregates
    │   └── utils/              # what fits nowhere else
    └── implementations/        # *.table.ts, *.serializer.ts, *.dynamoRepo.ts, *.inMemoryRepo.ts
```
- Create only the subfolders the domain needs; an empty `core/domain/` is noise.
- **Nothing sits beside `index.ts` and no second directory sits beside `internal/`.**
- **Placement follows the majority, not the nearest neighbour.** Older modules carry root-level files or odd nesting; do not mirror them. Count where a kind of file actually lives before placing one.
- **`core/` never imports `implementations/`.**
- **Moving files: use `git mv`** and confirm every entry in `git show --stat` is a rename.

## Public surface
- **Never re-export an imported symbol** outside `index.ts`. A file exports what it defines. Re-exporting hides the real location, adds a hop, and creates two import paths for one symbol.
- **`index.ts` is the module's export list.** `internal/` stays a directory so the boundary is greppable; a guard test can assert no outside file imports a deeper path.
- **Exemptions are explicit and few**: the composition root (it names the concrete factory the index does not export) and test fixtures. A new consumer that needs one type adds it to the index.
- **A barrel costs load time.** Keep module-scope side effects out of anything an index reaches, and use `import type` where only the shape is needed.
- **No second barrel**: no `_public/`, no `*.dto.ts`. A record type lives in `core/domain/<entity>.entity.ts`, an input type with the repo interface consuming it, a derived read type with the query handler producing it.

## Naming
- Kind-suffixed kebab-case files; a loader is `load-<what>.ts`; folders kebab-case.
- **A command file is the kebab-case of its class** (`CancelAllNurtureEmailsCommand` -> `cancel-all-nurture-emails.ch.ts`), never the triggering event. The event is the likeliest thing to change.
- **Per-command folder** equals the file stem; schema and tests beside it. Helpers shared by several commands go in `core/commands/_shared/`. The discriminated union of all commands lives in `core/commands/<context>-commands.schema.ts`.
- **The module follows its aggregate.** Name the aggregate for what it is; the module is its plural (`PortfolioProduct` -> `portfolio-products/`, `IPortfolioProductsRepository`). If the names do not pluralise to each other, one is misnamed; fix before the PR.
- **Tests**: `__tests__/` (never `__test__/`), mirroring the subject (`get-insights.qh.ts` -> `get-insights.qh.test.ts`). Shared fixtures, mocks and test-only in-memory repos live in `internal/testing/` (an in-memory repo that production or a prototype's runtime uses stays in `implementations/`).

## Static data
- **`core/constants/` holds data only.** A constants file exporting functions with query parameters (`getX(includeInternal)`, `getXBySlug`) is a repo, entity and query in disguise.
- **Server-owned config lives in `core/constants/`.** Anything a threshold or authorization decision depends on must not arrive on the wire; a request field feeding such a calculation is a defect.
- **Static data describing an entity you will eventually store** gets the full treatment now so the table arrives as a repo swap:
  - Record type in `core/domain/<entity>.entity.ts` (`<Entity>`, not `<Entity>Config`).
  - Rows in `core/constants/<domain>.seed.ts`, typed `readonly <Entity>[]`, imported only by the in-memory repo.
  - Retrieval through `I<Domain>Repository` in `core/repos/`, implemented as `implementations/<domain>.inMemoryRepo.ts`. The in-memory repo is a legitimate production implementation here.
  - **Filtering, sorting, selection live in the query handler that needs them**, not in shared exported helpers. Two queries sorting in opposite directions are separate projections.
  - **A derivation over one row goes on the entity when any command reads it, on an engine when only queries do.**

## Module boundary and layout (moved from SKILL.md)

- **A module is `modules/<plural>/index.ts` + `internal/`.** `index.ts` is the only door (its export list, like `package.json` `exports`); everything else is under `internal/`, and a cross-module import names the bare module root.
- **Never re-export an imported symbol** except in a module's own `index.ts`. No `_public/`, no `*.dto.ts`, no ad-hoc barrels. A type lives in the file that owns it; `index.ts` re-exports it outward.
- **File name carries its kind**, kebab-case: `.engine.ts`, `.ch.ts`, `.qh.ts`, `.schema.ts`, `.aggregate.ts`, `.entity.ts`, `.repo.ts`, `.table.ts`, `.serializer.ts`. Never PascalCase class-named files.
- **Modules, folders and repositories are plural; what they hold is singular.** The module follows its aggregate: name the aggregate first, the module is its plural (`PortfolioProduct` -> `portfolio-products/`, `IPortfolioProductsRepository`); if they don't pluralise to each other, one is misnamed, so fix it before the PR. Tests live in `__tests__/` beside their subject and mirror its name, kind included.
- Layout and placement rules: `references/module-layout.md`.
- **A file named for a class matches that class.** `WealthDates` lives in `wealth-dates.ts` (kebab-case of the main class); rename the file with the class, since a mismatch hides the symbol from search.
- **Test-only in-memory repos, mocks and fixtures live in `internal/testing/`**, never in `implementations/` or `__fixtures__/`; an in-memory repo that production or a prototype's runtime uses stays an implementation, so `implementations/` holds only what ships.
- **Name a command or module method for the domain concept, never for another module's feature.** `grantCredit`, not `grantGiftPackCredit`: the callee stays generic and never learns about its callers.
