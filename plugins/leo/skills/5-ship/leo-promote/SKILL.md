---
name: leo-promote
description: Use when opening or updating a promotion draft PR between long-lived branches (changelog grouped by tracker issue), verifying a release deploy, or back-porting the base branch into the integration branch with a no-squash merge commit. Needs a `Release branch` or `Integration branch`.
argument-hint: [integration | merged]   (default: base to release)
---

# Promotion PR

Roles come from the repo's `## Orchestrator` section (`leo-vocabulary`). `$ARGUMENTS` empty: **Open/update** with `BASE=<Release branch>`, `HEAD=<Base branch>`. `integration`: **Open/update** with `BASE=<Base branch>`, `HEAD=<Integration branch>`. `merged`: **After merge** (release promotions only). Anything else, or a missing role: ask which is meant.

Hard limits, whichever mode runs:
- Never `gh pr ready`, never watch the promotion's checks, and never merge it. A release merge triggers a deploy, and its timing is the developer's call (the same holds for integration to base).
- Never change a tracker issue's status and never propose it when the repo's `Human-only statuses` lists it.

## Open/update

`<BASE>`/`<HEAD>` are the pair chosen above. For `integration`, the post-deploy sections below are omitted and the PR title is the `HEAD` branch name.

1. `git fetch origin`, then `git log --no-merges --format='%h %s' origin/<BASE>..origin/<HEAD>`. Empty: report `nothing to promote` and stop.
2. For each commit's PR (`#NNNN` in the subject): `gh pr view <n> --json title,body,headRefName`. Collect its tracker IDs (the repo's `Tracker key` pattern in title, branch or body) and, when `Error monitoring` is set, its issue IDs from `Fixes <ID>` lines or issue URLs.
3. Write the body:
   - `Promotes <HEAD> to <BASE> (N commits)`.
   - One `### <KEY-123> <issue title>` section per tracker ID, listing its PRs as `#<pr> <title>`; read the title from the tracker.
   - PRs with no tracker ID: ask ONE PR AT A TIME with AskUserQuestion (up to 4 PRs per call) which tracker project it belongs to, options being the 2-3 likeliest active projects (recommended first) plus "No tracker issue". Then create one issue per chosen project (status untouched, PR links in the description) and file those PRs under it. "No tracker issue" PRs stay under `### No tracker issue`.
   - `### Risk / post-deploy`: migrations, backend paths (a deploy follows), env or secrets, manual steps any PR carries.
   - `### To resolve after deploy`: the collected error-monitoring IDs, if any.
   - End with the attribution line for PR bodies given in the session's system-reminder.
4. `gh pr list --base <BASE> --head <HEAD> --state open --json number,isDraft,url`: none, then `gh pr create --draft --base <BASE> --head <HEAD> --title "<title>" --body "<body>"`; one, then `gh pr edit <n> --body "<body>"` and keep its draft or ready state.
5. Report `promotion #<n> (draft|ready, N commits, M tracker issues)` with the URL, then stop.

## After merge

1. `gh pr list --base <Release branch> --head <Base branch> --state merged --limit 1 --json number,mergeCommit,body`. When it merged more than 24h ago, ask which promotion is meant.
2. **Backend:** when the promotion touched the repo's `Backend paths`, block on `gh run watch <id> --exit-status` for the deploy run named in `Release deploy checks` (the run carries the PR head SHA, not the merge SHA). No backend paths changed: no run is expected; say so. Key unset: say the check was skipped.
3. **Frontend:** follow the frontend check in `Release deploy checks` for the merge SHA until it reaches success. Key unset: say it was skipped.
4. **Error monitoring:** only once steps 2 and 3 are green, set each ID from the PR body's list to resolved through the `Error monitoring` tool. Skip any issue with new events after the deploy time and report it as still firing.
5. Report the deploy status per side and the issues resolved or skipped, with IDs. A failed deploy stops before step 4; report the failing job and log line.

## Also covers
- **Back-port the base branch:** When the base branch must be back-ported into the integration branch: read `references/backport.md`.
