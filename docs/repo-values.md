# Repo values (`## Orchestrator` keys)

The plugin carries no repo names. A repo states its values as `- **Key:** value` lines under `## Orchestrator` in its CLAUDE.md. The concepts, their keys, examples and policy keys are in the `leo-vocabulary` skill (`plugins/leo/skills/leo-vocabulary/references/concepts.md`); a skill whose purpose needs an undefined key stops, asks once and saves the answer there. `hooks/leo-lib.sh` reads the keys (`leo_repo_value`, `leo_repo_token`, `leo_repo_list`); an unset optional key leaves hooks inert.

Keys used by the agents and hooks and not in the concept table: `Routing`, `Conventions skill`, `Review inputs for UI diffs`, `Reviewer`, `Install command for fresh worktrees`, `CI skips drafts`, `Flaky tests`, `Critical journeys`, `Package manager`, `Lint command`, `Dead-code command`, `Frontend paths`, `E2E values`, `Copy language`, `Deploy host`, `Environments`.

Personal values (AWS read-only profile and region, personal stage names, `LEO_PROD_HOST_PATTERN`) live in the user's personal memory or `~/.claude/settings.json`, not in a repo.
