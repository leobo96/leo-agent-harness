# Repo values, base branch, heavy checks

**Repo values.** Routing, the conventions skill, review inputs, install command, e2e values and the CI-on-drafts fact come from the `## Orchestrator` section of the repo's CLAUDE.md (`- **Key:** value` lines); every other concept (branch roles, tools, commands, policy keys) is defined in `leo-vocabulary`, which also says what to do when a key is undefined. A value there overrides the plugin default of the same name.

**Base branch.** Never assume one. Resolve it in this order: (a) the user's personal preference (saved memory or personal CLAUDE.md), (b) the `Base branch` value in the repo's `## Orchestrator` section (or its Git/PR line), (c) the flow in the `leo-git-and-release-workflow` skill. Call the result "the resolved base".

## Heavy checks
Run the narrowest check yourself: filtered to the package, one heavy job at a time, Bash `timeout` 600000 ms. The root typecheck runs only as `Typecheck policy` says; never a full UI suite or a local production build, except the context run or dev-server run the user approved when you proposed the e2e run. Watch memory and kill background processes by PID, never `pkill`.
