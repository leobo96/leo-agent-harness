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
| Error-monitoring org, environments and excluded projects | `Error monitoring org`, `Prod environments`, `Non-prod environments`, `Excluded projects` | `acme`, `prod, vercel-production`, `staging, dev`, `legacy-app` | `leo-triage-errors` |
| A repo script that does the triage | `Triage script` | `node scripts/triage.mjs` | `leo-triage-errors` |
| Product analytics tool, its projects and the repo's event rules | `Analytics`, `Analytics projects`, `Tracking guidelines` | `Mixpanel`, `prod 123, non-prod 456`, `docs/TRACKING.md` | `leo-tracking-audit` |
| Domain ownership rules a spec must respect | `Domains` | `billing owns payments; sales views live in internal web` | `leo-feature-strategy` |
| Support inbox, its knowledge reference and ids | `Support inbox`, `Product knowledge`, `Support knowledge ids` | `Intercom`, `docs/product-model.md`, `wrapper skill` | `leo-support-deflection-wiki` |
| Status an issue gets after the base merge, and the bug-backlog project | `Status after base merge`, `Bug backlog project` | `Released Staging`, `Zero Bug Backlog` | `leo-ship` |
| Local quality gates | `Typecheck command`, `Related-test command` | `pnpm check`, `pnpm test` | `leo-ship` |
| Where infra commands run, the infra build command and the cloud region | `Infra directory`, `Infra build command`, `Cloud region` | `infra`, `sst build --stage <stage>`, `eu-central-1` | `leo-cfn-export-removal`, `leo-full-wipe-stage` |
| Language of issues and product pages | `Issue language` | `Italian` | `leo-feature-ops`, `leo-feature-strategy` |
| How to confirm a release deployed | `Release deploy checks` | `workflow deploy-prod.yml; deployment Production` | `leo-promote` |
| Which cloud account a task needs | `Cloud account check` | `aws sts get-caller-identity --query Account --output text` | `leo-preflight` |
| Web source directory | `Web source path` | `apps/web/src` | `leo-e2e-spec-drift` |
| E2E spec directory | `E2E spec path` | `apps/web/e2e/ui` | `leo-e2e-spec-drift` |
| Persisted data store and its read-only access | `Data store` | `DynamoDB; read-only profile in personal memory` | `leo-stored-shape-migration` |
| Identity stores to cross-check users | `Identity stores` | `BetterAuth Postgres, Cognito` | `leo-stored-shape-migration` |
| Window to quarantine a flaky test, where catches are logged, and the marker for critical journeys | `Flaky quarantine window`, `Test catch log`, `Critical journeys marker` | `24 hours`, `.docs/raw-sources/web/test-catch-log.md`, `@critical tag` | `leo-testing` (`references/test-value.md`) |
| Persisted query-cache allowlist and the e2e fault helpers | `Persisted cache allowlist`, `Network fault helpers` | `query-persist-allowlist.ts`, `e2e/_fixtures/network-faults.ts` | `leo-frontend-data-flow` |
| Check that every fetching surface has a `Loading` story | `Loading story check` | `pnpm skeleton-stories` | `leo-react-components` (`references/loading-states.md`) |
| Hook components call to emit analytics events | `Tracking hook` | `useTracking()` | `leo-tracking-audit` |
| Wiki folder, index file, raw sources, language, layout, external sources and protected paths | `Wiki directory`, `Wiki index file`, `Wiki raw sources`, `Wiki language`, `Wiki layout`, `Wiki external sources`, `Wiki protected paths` | `.docs/wiki/`, `WIKI.md`, `.docs/raw-sources/**`, `Italian` | `leo-curate-wiki` |
| Formatter and lint style the repo enforces | `Formatter settings` | `Biome: 2-space indent, single quotes, trailing commas; lint-staged on commit` | `leo-coder-workflow` |

Add a concept here when a second skill needs it; a skill that needs a key not listed adds a row in the same change.
