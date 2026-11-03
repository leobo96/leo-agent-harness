---
description: Pre-PR hygiene gate — pnpm check, lint, knip, sherif; report-only
disable-model-invocation: true
---

Report-only: fix nothing. Work from the repo root of the current worktree (`pwd` first; use absolute paths).

Run each command bare, in the foreground, with a long timeout, one at a time — never through a pipe or a trailing `echo` (a masked exit code reads as a false green). Read the Bash tool's own exit report:

1. `pnpm check` (all packages, from root; never `--filter`)
2. `pnpm lint` is autofix — run `pnpm exec biome check .` instead so nothing is rewritten
3. `pnpm knip`
4. `pnpm sherif`

Also: `git status --porcelain` (dirty?), current branch vs `origin/<branch>`, base is `staging`.

Then dispatch in parallel, Sonnet, read-only: `leo-copy-conformance-reviewer` and `leo-e2e-test-updater` if the diff touches `apps/web` or `packages/fe-common`; `leo-be-guidelines-auditor` if it touches backend paths; `leo-secrets-exposure-reviewer` if it touches `infra/`, env files, auth, API keys or webhooks. Add their verdicts to the table.

Output a table: step | pass/fail | first failing line (`error TS…`, `Failed:`, `ELIFECYCLE`). If something could not run, say why and what stays unverified. End with the single first fix.
