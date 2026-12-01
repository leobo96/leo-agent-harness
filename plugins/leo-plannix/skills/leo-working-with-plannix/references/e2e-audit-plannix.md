# E2E audit layout (Plannix values for `leo-test-audit` → `references/corpus/refresh-audit-artifact.md`)

- UI project for `--list`: `ui-chromium`, run from `apps/web`.
- Spec folders: `apps/web/e2e/ui/` (`<journey>/core/` core, `<journey>/extra/` extra), `apps/web/e2e/cosmetic/` and `apps/web/e2e/analytics/` (siblings of `ui/`, not inside it).
- Critical journeys carry `.t0` in the file name or the `@critical` tag.
- Arguments: the artifact URL (`E2E audit artifact`) and an optional journey name.
