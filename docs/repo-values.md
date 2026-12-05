# Repo values (`## Orchestrator` keys)

The plugin carries no repo names. A repo states its values as `- **Key:** value` lines under `## Orchestrator` in its CLAUDE.md. The concepts, their keys, examples and policy keys are in the `leo-vocabulary` skill (`plugins/leo-coding-harness/skills/leo-vocabulary/references/concepts.md`); a skill whose purpose needs an undefined key stops, asks once and saves the answer there. `hooks/leo-lib.sh` reads the keys (`leo_repo_value`, `leo_repo_token`, `leo_repo_list`); an unset optional key leaves hooks inert.

Every key the agents, hooks and skills read is a row in the concept table; a skill that needs a new one adds its row in the same change (`tests/run.sh` fails on a cited key that has no row).

Personal values (AWS read-only profile and region, personal stage names, `LEO_PROD_HOST_PATTERN`) live in the user's personal memory or `~/.claude/settings.json`, not in a repo.

## Example: a small app repo (Cinema Milano)

What a repo that used to carry its own overlay now states in its CLAUDE.md:

```
## Orchestrator
- **Base branch:** master
- **Module root:** src/lib
- **Server functions folder:** src/server
- **Import alias:** #/
- **Package manager:** pnpm
- **Analytics:** PostHog (keys in .env; the dev server returns 500 without them)
- **Worktrees folder:** .claude/worktrees (copy .env and .env.local into a new worktree, then install)
```
