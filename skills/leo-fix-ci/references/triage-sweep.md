# Triage sweep

Moved out of `SKILL.md`: run it only when the user named no single target.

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
