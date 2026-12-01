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
Moved to `references/target-shape.md` unchanged. Read it before this section; do not work from memory.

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
Five traps each cost a review round: 1. A cleared field is silently not cleared; 2. `Partial<Union>` and `Omit<Union, …>` do not distribute; 3. tsc will not catch a stale test fixture; 4. The `.display` trap; 5. Never bulk find-replace a rename. `references/traps.md` has the symptom and the fix for each; read it before writing the entity, serializer or handlers.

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
