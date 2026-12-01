# Refactor pillars (Plannix values for `leo-ddd-fcis` → `references/refactor-module.md`)

Modules to refactor: the wealth pillars (liabilities, wrappers, real estate, holdings and dossiers, instruments), onto the shape that cash (pillar 1) and alternatives (pillar 2) established.

Reference modules:
- **cash** (PRs #3834, #3846): partial updates, hard deletes, a connection aggregate. `apps/plannix-services/src/modules/cash/internal/`
- **alternatives** (PR #3853): soft delete, full-row put, `Money` on the entity, entity-only module surface. `apps/plannix-services/src/modules/alternatives/internal/`

Migration notes: the `refactor-traps-plannix` reference; the target shape is `leo-ddd-fcis` → `references/refactor-target-shape.md`. Alternatives is the smaller, cleaner read: start there. Per-pillar DAO inventory and blast radius: `.claude/plans/leo-pillar-entities-spec.md` (predates the traps file; where they disagree, the traps file wins).

Gates: `pnpm exec vitest run --config vitest.config.ts` in `apps/plannix-services`, from the worktree. The root `TURBO_FORCE=true pnpm check` (21 packages) belongs to the pre-push hook (`Typecheck policy: pre-push hook`), not to the agent.

Wire contract check: balanced add and remove of `*_in_display_currency` keys in the diff. Cash took four commits and was at the edge of readable.
