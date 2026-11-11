---
name: leo-fix-ci-v2
description: v2 test-strategy variant — only for plannix-orchestrator-v2 sessions; do not use otherwise. Use when CI is failing on a PR or branch in this repo, or when collecting the advisory CI results of a pushed commit (the second pass), and you need an autonomous, parallel diagnose-and-fix — one subagent per failing shard, a coordinator that merges and verifies, CI-only verification (no local build/e2e). Encodes the diagnose → stale-test-first → fix → adjacent-suite loop for the pnpm + turbo + Biome monorepo.
---

> v2 is switched on locally with `claude --agent plannix-orchestrator-v2` or `"agent": "plannix-orchestrator-v2"` in the gitignored `.claude/settings.local.json`.

# Fix CI v2 (autonomous, parallel, second pass)

Diagnose and fix red CI in this monorepo without supervision. Root-cause every failure; never paper over it. Announce: "Using leo-fix-ci-v2 to diagnose and fix the failing checks."

## Rules
- **Tests are advisory.** Nothing blocks a merge, and a push never waits for UI tests. Fixes for what CI finds land as a second pass after the push.
- **Fix only new failures.** A failure that is quarantined or already red on the base branch is known: report its count, do not fix it here.
- **Verification is CI-only.** Never run anything on the forbidden-runs list in `leo-coder-workflow-v2` → Checks. Push and read CI back instead.
- **Locally allowed, one after another, in the foreground:**
  - the failing test file: `pnpm -C <package dir> exec vitest run [--config vitest.unit.config.ts] <file>` (the `--config` flag for `apps/web` and `packages/fe-common`)
  - the package type check, filtered to the package, through the repo's heavy-run wrapper if it has one (e.g. `pnpm agent-check check --filter <package name>`)
  - 1–3 failing UI specs (`--workers=1`), through the repo's heavy-run wrapper if it has one (e.g. `pnpm agent-check ui --specs e2e/ui/<area>/<goal>.spec.ts …`); if the local run is refused, after the push use `pnpm e2e:ci --specs <same files> --ref <branch>` when the repo has it

## Where CI runs what
- **PR Checks** (`pr-checks.yml`, non-draft PRs to `dev` or `staging`; drafts never run it): Static (Biome, Grit plugins on changed files, skeleton story coverage), Types (`turbo run check --affected`), Types strict (advisory ratchet, outside Tier 1), Units (`turbo run test --affected` and `pnpm test:scripts`), Bundle (only when `apps/plannix-services` or its packages changed), and the aggregate `Tier 1`. **No UI tests.** It has a `workflow_dispatch` with a `base` input: `gh workflow run pr-checks.yml --ref <branch> -f base=staging`.
- **UI suite:** `post-push-ui-tests.yml` after pushes to `dev` and `staging` and nightly at 04:00 (which also runs the `@quarantine` tests), `post-deploy-ui-tests.yml` after deploys. Both advisory.
- **Targeted UI run:** `ui-targeted.yml`, 1–3 specs on the dev server, started by `pnpm e2e:ci --specs …`. Until that workflow is on `master`, `gh workflow run` cannot dispatch it: use the label trigger in `plannix-orchestrator-v2` step 4.
- **API regression (Bruno)** and other post-deploy jobs: `post-deploy.yml`.

## 0. Second pass for a pushed commit
1. Wait for the runs on the SHA with one background watch: `gh run watch <run-id> --exit-status` with `run_in_background` (or one Monitor), and keep working. `gh run list --commit <sha>` can be empty for ~2 minutes after a push; `gh api "repos/{owner}/{repo}/commits/<sha>/check-runs"` sees the runs at once.
2. When the runs finish, read the pushed commit's results with `gh run view <id> --log-failed`; compare them to the base branch's latest run by hand (default base `staging`, `dev` for a `dev` commit).
3. For every failed job (Playwright, Biome, Types, Units, Bundle, Bruno), list the failing check runs (§ 1) and compare against that base run.
4. Fix only the new failures, with § 2–5.

## Triage sweep (when no single target was named)
Unless the user named one target (a PR number, a run URL, one branch, or one SHA), open with a triage list of `dev` and `staging`, then fix every independent new failure without asking which to tackle.

```bash
for BR in dev staging; do
  echo "=== $BR ==="
  SHA=$(git rev-parse "origin/$BR")
  gh api "repos/{owner}/{repo}/commits/$SHA/check-runs" --paginate \
    --jq '.check_runs[] | select(.conclusion=="failure") | "  \(.name)"'
done
```

Post-deploy suites hang off a separate chain and do not appear above. Check them too:

```bash
for WF in post-deploy.yml post-push.yml deploy-staging.yml deploy-dev.yml; do
  gh run list --workflow "$WF" --limit 3 \
    --json databaseId,status,conclusion,headBranch,headSha,createdAt \
    --jq ".[] | \"$WF\t\(.conclusion // .status)\t\(.headBranch)\t\(.headSha[0:10])\""
done
```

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
Spawn all failing shards in parallel, in a single message, one subagent per shard. Subagents are read-only analysts and never touch the working tree; only the coordinator (§ 3) edits files.

Each subagent gets:
- the shard's failed-job log (`gh run view --log-failed --job <id>`)
- `git log --oneline -20 -- <paths the shard covers>` plus `git show` for the commits that look relevant (recently merged PRs are the #1 cause of a stale test or a floated dependency)
- this mandate, verbatim:

> Root-cause this failing shard. Check, in order: (1) stale test — did a schema/type/component contract change, leaving this test asserting the old shape? (2) lint/format-only — note it. (3) stale UI/e2e spec — a UI PR merged without updating `e2e/ui/`; diff the recently merged PRs' `src/` changes against this spec's assumptions (removed fields, new gates, new buttons breaking substring locators). (4) type error. (5) genuine logic regression. (6) deps PR — lockfile/package.json changed; check for a floated caret range or a playwright-version/container-tag mismatch.
>
> Classify the red as regression, outdated, flaky or unclear (`.claude/rules/test-value.md`). Produce a minimal fix as a **unified diff** (do not edit files) plus a **one-line explanation** of the root cause. You are forbidden from running any build or test, local or otherwise: reason from the log and the diffs you are given.

## 3. Coordinator: merge, resolve overlaps
1. Apply each diff. If two shards touch the same file or region, resolve by hand: prefer the more targeted change, re-read the file to confirm both root causes are addressed.
2. `git diff --stat`: confirm only in-scope files changed.

## 4. Verify: targeted only
Run the locally allowed commands above for each shard, one after another. If a shard has no locally runnable equivalent, skip local verification for it and say so in the output table: CI is the check.

## 5. Push and let CI verify

```bash
git add <in-scope paths>       # explicit paths only, never -A/-u
git commit -m "fix(ci): <what was actually wrong, per shard>"
git push
```

- Push to the branch the failure is on. Do not stop and ask because UI tests have not run: they are advisory and run after the push.
- Then run § 0 for the new SHA.

## Output
Finish with a compact table, one row per shard:

| Shard | New or known | Root cause | Files changed | CI status |
|---|---|---|---|---|

## Guardrails
- **Root cause, not suppression.** Never `--no-verify`, never delete or skip a test to make CI pass, never add a silent-pass guard (`.claude/rules/test-value.md`, `leo-testing-v2`). A flaky test is quarantined as `leo-testing-v2` says.
- **Check scope before pushing.** Print staged files; unstage unrelated files and commits, push only the in-scope ones, and report what was left out.
- **Don't "fix" the intentional.** Sequential Stripe calls and FE/BE Zod duplication are deliberate (CLAUDE.md): leave them.
- **Handler files aren't unit-tested.** If a test targets a Lambda handler file, fix the underlying domain service or repo instead (`leo-testing-v2` → Don't test wiring).
- **Subagents never edit files or run builds or tests.** They return diffs and explanations only; the coordinator is the sole writer.
- **One background watch per run.** Never a foreground polling loop, never `gh pr checks --watch` plus parallel `gh run list/view` polls; read job logs once at completion. After a 403, check `gh api rate_limit` and wait until `reset` instead of retrying.
- **Post-Push cancels itself.** `cancel-in-progress` means a later push to staging cancels the earlier run: watch the run for the current staging head, and treat `cancelled` as superseded, not failed.
- **A run that skips the suite never shares a cancel-in-progress group with runs that execute it.** Give back-port merges (and docs-only pushes) their own concurrency group suffix, or a cheap skipped run cancels the real run it replaces.
