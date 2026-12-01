# Refactor a module onto the target shape

Keys: `Refactor reference modules` (the worked examples, their PRs and what each shows), `Typecheck command`, `Related-test command`, `Wire contract check`. One undefined: `leo-vocabulary`.

Move a module onto entity + serializer + thin repo + handlers, using the `Refactor reference modules` as the truth: start from the smallest, cleanest one and reach for the others when the module has partial updates or an aggregate. This file is the summary; those trees are the truth. The steady-state rules are in this skill's other references (`repositories.md`, `aggregates-entities-serializers.md`); the repo overlay (see `Refactor reference modules`) holds the repo's migration notes: the target shape per layer and the traps that cost review rounds.

## Order
1. Entity + serializer + `static create`, with a unit test on the hydration defaults.
2. Repo down to its primitives; move what fails the test into handlers.
3. Re-point the module implementation; it should only construct handlers and forward.
4. Flip the module surface to entities, then fix every consumer and fixture.
5. Read models: `.snapshot` access, `Money` returns, and move any method that depends on nothing but the entity onto the entity.
6. Run both gates, then the module-boundary test.

Doing 2 before 1 leaves `save` without an entity to save. Doing 5 before 4 means re-editing the same read models twice.

## Gates
Run from the worktree (cwd reverts between calls, and a root-relative check silently verifies the primary tree): the `Typecheck command` (root run per `Typecheck policy`; with `pre-push hook`, filtered to the touched packages), then the module's `Related-test command`. The module-boundary test catches fixtures importing `internal/`; export what they legitimately need from the module's `index.ts` (usually the entity and the serializer). Before pushing, run `Wire contract check`: the refactor must not change the frontend contract, and an unbalanced add or remove of wire keys is a change you did not intend.

## Scope per PR
One module per PR, with the entity work split from the repo and handler work into separate commits: they review very differently. If the `Money` conversion of a shared read model is large, it is its own commit inside the same PR.
