# Repo values (`## Orchestrator` keys)

The plugin carries no repo names. A repo states its values as `- **Key:** value` lines under `## Orchestrator` in its CLAUDE.md; `hooks/leo-lib.sh` reads them (`leo_repo_value`, `leo_repo_token`, `leo_repo_list`). An unset key means the category is not used: hooks stay inert, and flows ask once through AskUserQuestion and suggest saving the answer.

| Group | Keys |
|---|---|
| Branches | `Base branch` (PR target), `Integration branch` (optional; receives a back-port of every base-branch merge), `Release branch` (optional; receives promotion PRs). Promotion and back-port apply only when the last two are set; the protected-branch list is built from the three plus `main`/`master`. |
| Tool categories | `Tracker` (tool name first, e.g. Linear), `Tracker key`, `Human-only statuses` (backticked list), `Status after base merge`, `Error monitoring`, `Analytics`, `Support inbox`, `Deploy host`, `Environments` |
| Commands | `Package manager` (else from the lockfile), `Typecheck command` (else a root `check` script), `Related-test command`, `Lint command`, `Dead-code command`, `Frontend paths`, `E2E values` |
| Language | `Issue language` (default English), `Copy language` (Italian turns on the apostrophe check) |
| Existing | `Routing`, `Conventions skill`, `Review inputs for UI diffs`, `Reviewer`, `Install command for fresh worktrees`, `CI skips drafts`, `Flaky tests`, `Critical journeys` |

Personal values (AWS read-only profile and region, personal stage names, `LEO_PROD_HOST_PATTERN`) live in the user's personal CLAUDE.md or `~/.claude/settings.json`, not in a repo.
