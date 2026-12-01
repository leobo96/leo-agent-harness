---
name: leo-pre-pr
description: Use when running the pre-PR hygiene gate before opening or updating a PR, or when linting a PR body (number or file path) before create or edit: the repo's typecheck, lint and dead-code commands, git state, a reviewer pass and the PR body checks; report only, fixes nothing.
argument-hint: "[PR number | path to body file, to lint the body only]"
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
---

# Pre-PR gate

Report-only: fix nothing. Work from the repo root of the current worktree (`pwd` first; use absolute paths).

Run each command bare, in the foreground, with a long timeout, one at a time — never through a pipe or a trailing `echo` (a masked exit code reads as a false green). Read the Bash tool's own exit report:

## Steps

1. The repo's Typecheck command (Orchestrator key; e.g. `pnpm check`; all packages, from root; never filtered)
2. The repo's Lint command (Orchestrator key). If it autofixes (e.g. `pnpm lint`), run its check-only form instead (e.g. `pnpm exec biome check .`) so nothing is rewritten
3. The repo's Dead-code command (Orchestrator key; e.g. `pnpm knip` and `pnpm sherif`, one step each)

Also: `git status --porcelain` (dirty?), current branch vs `origin/<branch>`, base is the repo's Base branch (Orchestrator key).

PR body: when `$ARGUMENTS` names a PR number or a body file, or a PR is already open for the branch, also run the checks in `references/pr-body.md` and add one row per check to the table. With `$ARGUMENTS` and nothing else asked, run only those checks.

Then dispatch one `leo-reviewer` (Sonnet, read-only); it applies the backend, copy and secrets checklists the diff needs. Add its verdict to the table.

Output a table: step | pass/fail | first failing line (`error TS…`, `Failed:`, `ELIFECYCLE`). If something could not run, say why and what stays unverified. End with the single first fix.
