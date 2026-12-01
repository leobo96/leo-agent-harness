---
name: leo-px-promote
description: Use when opening or updating the staging→master draft promotion PR (changelog by Linear ID); the argument dev does dev→staging, merged verifies the prod deploy and resolves the linked Sentry issues.
argument-hint: [dev | merged]   (default: staging→master)
disable-model-invocation: true
---

`$ARGUMENTS` empty → **Open/update** with `BASE=master`, `HEAD=staging` (default). `$ARGUMENTS` = `dev` → **Open/update** with `BASE=staging`, `HEAD=dev`. `$ARGUMENTS` = `merged` → **After merge** (master promotions only). Anything else → ask which of the three is meant.

Hard limits, whichever mode runs:
- Never `gh pr ready`, never watch the promotion's checks, and never merge it. A master merge fires Deploy PROD, and its timing is Leo's call (the same holds for dev→staging).
- Never change a Linear issue's status, and never propose it. Released Prod / Completed is human-only.
- Merging a promotion needs an AskUserQuestion yes even after "promote": show the commit count, red or advisory checks and post-deploy steps. "Merge when pre-promotion is green" means ALL Pre-promotion jobs green, advisory ones included; red advisory jobs are root-caused (`leo-fix-ci`), not waived. "Push to staging, then open the PR to master" waives the PR into staging and its UI-test gate, never the prod merge: base the branch on `origin/staging`, cherry-pick only the scoped commit, never push local `dev` HEAD to `staging`, open `staging` to `master` as a draft and merge it with `--merge`.

## Open/update

Below, `<BASE>`/`<HEAD>` are the pair chosen above (`master`/`staging` or `staging`/`dev`). For `dev`, "Deploy PROD" in the Risk section becomes "staging deploy", the Sentry section is omitted, and the PR title is `Dev`.

1. `git fetch origin`, then list
   `git log --no-merges --format='%h %s' origin/<BASE>..origin/<HEAD>`.
   Empty → `✅ nothing to promote` and stop.
2. For each commit's PR (`#NNNN` in the subject), run `gh pr view <n> --json title,body,headRefName`.
   Take its Linear IDs (`DEV-\d+` in title, branch or body) and its Sentry short IDs (`Fixes <PROJECT>-<ID>` or a sentry.io issue URL).
3. Write the body:
   - `Promotes <HEAD> → <BASE> (N commits)`.
   - One `### DEV-XXXX <issue title>` section per Linear ID, with its PRs as `#<pr> <title>`. Use `get_issue` for the title.
   - PRs with no Linear ID: before writing the body, call `list_projects` (team `DEV`, state `started`) and ask the user ONE PR AT A TIME with AskUserQuestion (up to 4 PRs per call, one question each; never one question for the whole group) which project that PR belongs to. Options: the most likely 2-3 active projects for that PR (recommended first), plus "No Linear issue"; "Other" is automatic. Never offer Belfort/Helix projects (labels only). Then, per chosen project, create one issue (`save_issue`, team `DEV`, Italian title and description, status untouched, PR links in the description) and file that project's PRs under its `### DEV-XXXX` section. "No Linear issue" PRs stay under `### No Linear issue`.
   - `### Risk / post-deploy`: migrations, backend paths (a Deploy PROD run follows), env/secrets, manual steps any PR carries.
   - `### Sentry to resolve after deploy`: the collected short IDs, if any.
   - End with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
4. `gh pr list --base <BASE> --head <HEAD> --state open --json number,isDraft,url`:
   - None → `gh pr create --draft --base <BASE> --head <HEAD> --title "Staging"` (`"Dev"` for dev→staging) `--body "<body>"`.
   - One → `gh pr edit <n> --body "<body>"`. Keep its draft/ready state as is.
5. Report `✅ promotion #<n> (draft|ready, N commits, M Linear issues)` with the URL, then stop.

## After merge

1. `gh pr list --base master --head staging --state merged --limit 1 --json number,mergeCommit,body`. If the latest one merged more than 24h ago, ask which promotion is meant.
2. **Backend:** if the promotion touched `apps/plannix-services/**`, `apps/be-common/**`, `infra/**` or backend `packages/*`, block on
   `gh run watch <id> --exit-status` for the matching `deploy-prod.yml` run. Find it with `gh run list --workflow=deploy-prod.yml --limit 5`; the run carries the PR head SHA, not the master merge SHA. No backend paths → no run expected; say so.
3. **Frontend:** `gh api "repos/plannix/plannix/deployments?sha=<merge-sha>"` → the `Production – plannix-app` deployment → its `/statuses` reach `success`.
4. **Sentry:** only once steps 2–3 are green, use the Sentry MCP `update_issue` to set each ID from the PR body's `Sentry to resolve` list to `resolved`. Skip any issue that has new events after the deploy time, and report it as still firing.
5. Report: deploy status per side, Sentry resolved or skipped with IDs. A failed deploy stops before step 4. Report the failing job and log line.
