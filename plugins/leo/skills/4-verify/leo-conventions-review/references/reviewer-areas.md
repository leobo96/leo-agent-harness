# Reviewer area checklists

Used by the `leo-reviewer` agent. Apply only the sections whose area the diff touches (Conventions always).

## Backend
Apply the rules of the loaded skills (`leo-ddd-fcis`, `leo-zod-schemas`, `leo-typescript-core`: read-schema nullability, FCIS handlers, row types and serializers, DI narrowing, casts, `?? undefined`). Checks only the reviewer makes:
1. Modules, subdomain folders and repositories are plural; entities and per-entity files singular; repo methods match sibling naming.
2. Queries never write (no seed-on-read; the one exception is a read-through cache fill of derived data, `leo-ddd-fcis` → `cqrs-and-fcis.md`).
3. FCIS: handlers load, then a pure decision, then save. Flag I/O inside decision files.
4. For any renamed or removed symbol, grep every source tree (every source tree: the app and any separately compiled server or functions folder).
5. Handler deps: open the `*Deps` type of every new or changed command and query handler; flag any member that is not a repository (neighbour, clock, service, module, another handler); time is `now` on the input. `leo-ddd-fcis` → DI and module interfaces.
## Copy
1. Added localized copy: a straight `'` inside a sentence where the language uses the typographic one (per the repo's `Copy language`, e.g. curly `’` for Italian).
2. Added `.tsx` lines: user-facing literals in JSX text or props (`label=`, `title=`, `placeholder=`, `aria-label=`); copy belongs in the message or glossary files. Ignore classNames, ids, testids, enum values.
3. Added test and e2e lines: retyped copy (`getByText("...")`, `toHaveText("...")`) instead of an import from the message or glossary file.
4. A new key whose text already exists among the shared action and label keys.

## Secrets
1. `NEXT_PUBLIC_*` whose name or value looks like a KEY, SECRET, TOKEN or PASSWORD (code, `.env*`, hosting or workflow config).
2. A secret bound to a function must be reached by every invocation; otherwise read it lazily. A bound-but-unset secret takes the whole function down; no per-stage placeholders.
3. Secrets, tokens, API keys or full auth headers in logs, error payloads and messages, API-collection files, fixtures or committed `.env` files.
4. A new env var name missing from the repo's env registry (and the secret list for secrets).
5. An API key used outside the scope the repo's CLAUDE.md or docs give it. Quote names only, never values.

## E2E scoring (any diff that adds or changes an e2e test)
Load `leo-testing` and read `references/layers-and-e2e.md` -> Planning and scoring e2e. For every added or changed test (read the page objects and fixtures it calls):
1. Classify it: core, extra or other (cosmetic, analytics, to-unit, to-component, harness). Flag HIGH a core goal with no core test, a core test that is really a variant, and a to-unit or to-component test written as e2e.
2. Score it 0-10 as five criteria, 0-2 each (C1 outcome on screen, C2 one claim, C3 hermetic, C4 deterministic, C5 right layer), and name the points lost with the smallest fix.
3. Flag HIGH any core test under 10 and any extra test under 7; list extra tests of 7-9 as LOW with their fix.
End with a table `test | class | score | lost points | fix`, then the per-class mean.

## E2E coverage (plan-complete review only)
1. Decide whether the change is user-visible. If not, say so and skip this section.
2. For each changed UI file: does a sibling story exist and still compile against the changed props? Is each behavior covered at the one layer `leo-testing` requires (never ask for a component or jsdom render test)?
3. Grep the `E2E spec path` for the changed routes, components, testids and copy. List the specs that cover the change and the specs it likely breaks (a newly required form field, a renamed label or testid, moved copy). Flag a missing spec as a gap for the coder to write; you never write one.
4. Map each affected spec to its context (the spec folder per journey → its run context, from the package scripts). A shared helper or page object counts as a change to every context that imports it.
5. End with `Run proposal:` the affected spec paths and contexts, and whether a few-specs dev-server run or a context run fits. The orchestrator asks the user; you run nothing.

## Conventions (every diff)

Grep the diff's `+` lines for each pattern, then open the file at that line to confirm: a grep hit is a candidate, not a verdict; context and removed lines are never violations. Read the live `CLAUDE.md` and `.claude/rules/*.md` first, since rules evolve.

| Convention | What to grep for in `+` lines | Confirm by reading | Suggested-fix shape |
|---|---|---|---|
| No re-exports | `export \{.*\} from` (barrel), or a symbol imported then immediately re-exported | Is the module's own definition, or just relaying an import? | "Import directly from `<source>` at each call site; delete the re-export." |
| Optional over nullable (write side) | New Zod field: `.nullable()` on a command/form schema | Is this a write-boundary schema (command/form), not a read/query schema? | "Use `.optional()` — write schemas model absence as omitted, not present-null." Read/query schemas should do the reverse — flag a `.optional()` there too (see the repo's `Conventions skill` (schemas)). |
| Inline single-use mappers | A named, exported `map<X>To<Y>` / `to<Y>Dao` function with exactly one call site (`grep -rn` the export name repo-wide) | Confirm truly one consumer, not a test-only second caller | "Inline the mapping at its one call site; delete the named export." |
| `id` not `uuid` | New entity id field/param named `uuid`, `Uuid`, or bare `randomUUID()` without a domain prefix | Is this a new entity id (not an existing third-party/wire field genuinely called `uuid`)? | "Rename to `id` / `` `<prefix>_${randomUUID()}` `` per the repo's `Conventions skill` (entity ids)." |
| Derive from `<X>Row`, not a copy | A new hand-written interface/type duplicating an existing `<X>Row`'s fields (same field list, different name, e.g. `XRecord`) | Does a Row for this entity already exist? Is the new type structurally a subset or superset of it? | "Derive from `<X>Row` (or the relevant `Omit`/`Pick`/`Partial`) instead of a hand-copied type." Row types live in `implementations/` only (`leo-ddd-fcis` → repositories); repo and command input types derive from the Row or the entity, never a third copy. |
| No redundant params when a container exists | A function call/signature passing 2+ individual fields that are all already properties of one object also in scope/available (`fn(container.a, container.b, ...)`) | Is the container object actually available at the call site, and are ALL passed fields sourced from it? | "Pass `container` (or the narrowed slice of it) instead of unpacking its fields into separate params." |
| Exact production copy in tests | A test assertion/fixture string (`toHaveTextContent`, `getByText`, snapshot literal) containing a straight apostrophe `'` where the real UI copy (locale file / component literal) uses a curly one `'`, or any other char mismatch vs the source string | Diff the test's literal against the actual copy source (locale JSON / component string) — not just eyeballing | "Match the source copy exactly, including the curly apostrophe (`'`), instead of a straight `'`." |
