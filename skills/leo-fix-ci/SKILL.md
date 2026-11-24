---
name: leo-fix-ci
description: Use when CI is failing on a PR or branch, or when reading the advisory CI results of a pushed commit (second pass): diagnose each failing shard in parallel, fix only new failures, verify on CI only.
---

# Fix CI (autonomous, parallel, second pass)

Diagnose and fix red CI in this repo without supervision. Root-cause every failure; never paper over it. Announce: "Using leo-fix-ci to diagnose and fix the failing checks."

## Rules
- **Tests are advisory.** Nothing blocks a merge, and a push never waits for UI tests. Fixes for what CI finds land as a second pass after the push.
- **Fix only new failures.** A failure that is already red on the base branch is known: report its count, do not fix it here.
- **Verification is CI-only.** Never run anything on the forbidden-runs list in `leo-coder-workflow` -> Checks, and never a local production build or a long local suite to reproduce a CI failure (a full local build once orphaned turbopack workers and ballooned to 25 GB RAM). Push and read CI back instead.
- **Locally allowed, one after another, in the foreground, under a strict `timeout`:**
  - the failing test file, through the Orchestrator section's `Related-test command` narrowed to that file (e.g. `pnpm -C <package dir> exec vitest run <file>`)
  - the package type check (`Typecheck command`), filtered to the package (never the unfiltered root check)
- **Failing UI specs are not rerun by the fix-ci subagents or the coordinator.** They report "rerun proposed: <specs or context>"; the orchestrator may run it only through its consented proposal (`leo-testing` -> E2E runs). A local run on a dev server cannot prove a fix for a failure that only appears on the deployed build; say so, and let CI be the check.

## Where CI runs what
- **PR gate** (the repo's PR-gate workflow, found under `.github/workflows`; non-draft PRs to the base branch or integration branch, drafts never run it; Plannix: `pr-checks.yml`): static checks (lint, custom lint plugins on changed files), types, unit tests of affected packages, a bundle check when backend packages changed, and an aggregate job. **No UI tests.** It may have a `workflow_dispatch` with a `base` input (never a standalone re-verify of a fix; a push is): `gh workflow run <pr-gate workflow> --ref <branch> -f base=<base branch>`.
- **UI suite:** the repo's post-push workflow after pushes to the base and integration branches (and nightly), and its post-deploy UI workflow after deploys (both found under `.github/workflows`; Plannix: `post-push-ui-tests.yml`, `post-deploy-ui-tests.yml`). Both advisory.
- **API regression and other post-deploy jobs:** the repo's post-deploy workflow (Plannix: `post-deploy.yml`, Bruno).

## 0. Second pass for a pushed commit
1. Wait for the runs on the SHA with one background watch (a single `gh run watch` or one Monitor, never a polling loop): `gh run watch <run-id> --exit-status` with `run_in_background` (or one Monitor), and keep working. `gh run list --commit <sha>` can be empty for ~2 minutes after a push; `gh api "repos/{owner}/{repo}/commits/<sha>/check-runs"` sees the runs at once.
2. When the runs finish, read the pushed commit's results with `gh run view <id> --log-failed`; compare them to the base branch's latest run by hand (default: the Orchestrator section's `Base branch`, or its `Integration branch` for a commit there).
3. For every failed job (UI specs, lint, types, units, bundle, API regression), list the failing check runs (§ 1) and compare against that base run.
4. Fix only the new failures, with § 2–5.

## Triage sweep (when no single target was named)
Unless the user named one target (a PR number, a run URL, one branch, or one SHA), open with a triage list of the base branch and, when set, the integration branch (from the Orchestrator section), then fix every independent new failure without asking which to tackle.

```bash
for BR in <base branch> <integration branch, if set>; do
  echo "=== $BR ==="
  SHA=$(git rev-parse "origin/$BR")
  gh api "repos/{owner}/{repo}/commits/$SHA/check-runs" --paginate \
    --jq '.check_runs[] | select(.conclusion=="failure") | "  \(.name)"'
done
```

Post-deploy suites hang off a separate chain and do not appear above. Check them too:

```bash
for WF in <the repo's post-deploy, post-push and deploy workflows (Plannix: post-deploy.yml post-push.yml deploy-staging.yml deploy-dev.yml)>; do
  gh run list --workflow "$WF" --limit 3 \
    --json databaseId,status,conclusion,headBranch,headSha,createdAt \
    --jq ".[] | \"$WF\t\(.conclusion // .status)\t\(.headBranch)\t\(.headSha[0:10])\""
done
```

**Advisory jobs count.** The advisory UI jobs (`E2E advisory (extra and cosmetic) / UI tests (<context>)`) run inside the repo's pre-promotion workflow (when it has an Integration or Release branch) and the post-push and post-deploy UI workflows. They are advisory for merging, not for this skill: a red advisory job is a failure to triage and fix like any other. A sweep that finds nothing is not final while checks are still running: the advisory jobs finish after the PR Checks. List every run on the SHA, including the in-progress ones, and read the failed jobs of each finished run:

```bash
for BR in <Base branch> <Integration branch, if set>; do
  SHA=$(git rev-parse "origin/$BR")
  gh api "repos/{owner}/{repo}/commits/$SHA/check-runs" --paginate \
    --jq '.check_runs[] | select(.status!="completed" or .conclusion=="failure") | "\(.status)\t\(.conclusion)\t\(.name)\t\(.details_url)"'
done
```

Any `in_progress` or `queued` row means the sweep is incomplete: arm one background watch (§ 0) and sweep again when it ends. When a Release branch is set, include the open promotion PR's head SHA (`gh pr list --base <Release branch> --head <Base branch> --json headRefOid`) and the PR runs it triggered (`gh run list --commit <sha>`).

A post-deploy failure is often environmental (expired CI seed-user credentials, a missing permission) rather than a code defect: report it to the user, never "fix" it by weakening the check. Present a compact list (branch, suite, how many tests or jobs, code or environment, new or known), then start on all independent new code failures. Ask only when failures conflict or the target is unclear.

## 1. Get the failing jobs by SHA, not `gh run list`

```bash
SHA=$(git rev-parse HEAD)   # or the SHA the user handed you
gh api "repos/{owner}/{repo}/commits/$SHA/check-runs" --paginate \
  --jq '.check_runs[] | select(.conclusion=="failure") | "\(.name)\t\(.details_url)"'
```

For a run URL (`…/actions/runs/<id>`):

```bash
gh run view <id> --json jobs --jq '.jobs[] | select(.conclusion=="failure") | "\(.name)\t\(.databaseId)"'
gh run view <run-id> --log-failed --job <job-id> | tail -200
```

## 2. Fan out: one read-only subagent per failing shard
Spawn all failing shards in parallel, in a single message, one subagent per shard. How many run at once follows the user's Agent budget choice (the orchestrator's question); without one, run at most 4 and ask before more. Subagents are read-only analysts and never touch the working tree; only the coordinator (§ 3) edits files.

Each subagent gets:
- the shard's failed-job log (`gh run view --log-failed --job <id>`)
- `git log --oneline -20 -- <paths the shard covers>` plus `git show` for the commits that look relevant (recently merged PRs are the #1 cause of a stale test or a floated dependency)
- this mandate, verbatim:

> Root-cause this failing shard. Check, in order: (1) stale test — did a schema/type/component contract change, leaving this test asserting the old shape? (2) lint/format-only — note it. (3) stale UI/e2e spec — a UI PR merged without updating the UI specs; diff the recently merged PRs' source changes against this spec's assumptions (removed fields, new gates, new buttons breaking substring locators). (4) type error. (5) genuine logic regression. (6) deps PR — lockfile/package.json changed; check for a floated caret range or a playwright-version/container-tag mismatch.
>
> Classify the red as regression, outdated, flaky or unclear (per the repo's own test rules). Produce a minimal fix as a **unified diff** (do not edit files) plus a **one-line explanation** of the root cause. You are forbidden from running any build, test or Playwright spec, local or otherwise: reason from the log and the diffs you are given. For a failing UI spec, end with "rerun proposed: <specs or context>" instead of running it.

## 3. Coordinator: merge, resolve overlaps
1. Apply each diff. If two shards touch the same file or region, resolve by hand: prefer the more targeted change, re-read the file to confirm both root causes are addressed.
2. `git diff --stat`: confirm only in-scope files changed.

## 4. Verify: targeted only
Run the locally allowed commands above for each shard, one after another. If a shard has no locally runnable equivalent (some UI walks cannot reproduce locally even in dev mode), skip local verification for it and say so in the output table: CI is the check. Collect the "rerun proposed" lines for the orchestrator.

## 5. Push and let CI verify

```bash
git add <in-scope paths>       # explicit paths only, never -A/-u
git commit -m "fix(ci): <what was actually wrong, per shard>"
git push
```

- Push to the branch the failure is on. Do not stop and ask because UI specs have not run locally: they are advisory and run after the push.
- Then run § 0 for the new SHA.

## Output
Finish with a compact table, one row per shard:

| Shard | New or known | Root cause | Files changed | CI status |
|---|---|---|---|---|

## Guardrails
- **Root cause, not suppression.** Never `--no-verify`, never delete or skip a test to make CI pass, never add a silent-pass guard (`leo-testing`, plus the repo's own test rules). A flaky test is quarantined or fixed per `leo-testing` → Flaky tests.
- **Check scope before pushing.** Print staged files; unstage unrelated files and commits, push only the in-scope ones, and report what was left out.
- **Don't "fix" the intentional.** Leave what the repo's CLAUDE.md marks as intentional (Plannix: sequential Stripe calls, FE/BE Zod duplication).
- **Handler files aren't unit-tested.** If a test targets a Lambda handler file, fix the underlying domain service or repo instead (`leo-testing` → Don't test wiring).
- **Subagents never edit files or run builds or tests.** They return diffs and explanations only; the coordinator is the sole writer.
- **One background watch per run.** Never a polling loop, never `gh pr checks --watch` plus parallel `gh run list/view` polls; read job logs once at completion. After a 403, check `gh api rate_limit` and wait until `reset` instead of retrying.
- **Post-push cancels itself.** `cancel-in-progress` means a later push to the base branch cancels the earlier run: watch the run for the current branch head, and treat `cancelled` as superseded, not failed.
- **A run that skips the suite never shares a cancel-in-progress group with runs that execute it.** Give back-port merges (and docs-only pushes) their own concurrency group suffix, or a cheap skipped run cancels the real run it replaces.
- **A new workflow file cannot be dispatched until it is on the default branch,** and `workflow_dispatch` inputs are also read from it (422). Dispatch an existing default-branch orchestrator at the branch ref and gate branch-only jobs on `event_name`.
- **Never leave a watch or polling process running when you finish.** If a run is still in progress at the end, report the in-progress state.
- **No targeted CI.** Do not dispatch or label a targeted UI run (`leo-testing` -> E2E runs).
