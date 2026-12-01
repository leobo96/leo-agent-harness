# Repo concept map

Skills name a concept ("the base branch", "the error-monitoring tool"), never a product. Each repo binds its concepts to its own tools in the `## Orchestrator` section of its CLAUDE.md as `- **Key:** value` lines. An unset key means the skill skips the step that needs it and says so; it never guesses a tool.

| Concept | Key | Example value | Used by |
|---|---|---|---|
| Where feature PRs land | `Base branch` | `staging` | every git flow skill |
| Receives every base merge | `Integration branch` | `dev` | `leo-backport`, `leo-hotfix`, `leo-promote` |
| Production ships from | `Release branch` | `master` | `leo-promote` |
| Issue tracker and its key | `Tracker`, `Tracker key` | `Linear`, `DEV` | `leo-promote`, `leo-preflight` |
| Statuses only a human sets | `Human-only statuses` | `Released Prod / Completed` | `leo-promote` |
| Error-monitoring tool | `Error monitoring` | `Sentry` | `leo-promote` |
| Paths whose change triggers a backend deploy | `Backend paths` | `apps/api/**, infra/**` | `leo-promote` |
| How to confirm a release deployed | `Release deploy checks` | `workflow deploy-prod.yml; deployment Production` | `leo-promote` |
| Which cloud account a task needs | `Cloud account check` | `aws sts get-caller-identity --query Account --output text` | `leo-preflight` |

Add a concept here when a second skill needs it; a skill that needs a key not listed adds a row in the same change.
