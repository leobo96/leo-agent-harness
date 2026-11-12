---
name: leo-fix-ci
description: Use when CI is failing on a PR or branch in this repo and you need an autonomous, parallel diagnose-and-fix — one subagent per failing shard, a coordinator that merges and verifies, CI-only verification (no local build/e2e). Encodes the diagnose → stale-test-first → fix → adjacent-suite loop for the pnpm + turbo + Biome monorepo.
---

# Fix CI (autonomous, parallel)

Diagnose and fix a red run in this monorepo without supervision. Root-cause
every failure; never paper over it. Announce: "Using leo-fix-ci to diagnose and
fix the failing checks."

## NON-NEGOTIABLE: verification is CI-only

**Never run a local production build or a long local test suite to
reproduce a CI failure.** No `pnpm build`, no `build:app`, no bare `pnpm
test` (whole-repo), no `pnpm e2e:ui`, no Storybook build. A prior full
local build orphaned turbopack workers and ballooned to 25GB RAM
(`feedback_no_background_full_builds`) — that risk is not worth taking when
CI is the actual gate anyway.

The only locally-permitted commands, and only under a strict timeout (see
§ 4), are:
- `pnpm check` (repo root — never `--filter check`, per CLAUDE.md)
- the *specific* failing test file(s), e.g. `pnpm --filter=<pkg> test
  <file>` or `vitest run <file>`

Everything else is verified by pushing and reading CI back. If you catch
yourself about to run a full build or full suite "just to be sure," stop —
push instead and read the run.

## 0. Triage first — list recent failures on dev AND staging, then fix

**Unless the user named a single specific target (a PR number, a run URL, or
one branch), always open with a triage list.** Don't assume the current
branch. Sweep both long-lived branches and present what's red, then fix every
independent failure without asking which to tackle.

```bash
for BR in dev staging; do
  echo "=== $BR ==="
  SHA=$(git rev-parse "origin/$BR")
  gh api "repos/{owner}/{repo}/commits/$SHA/check-runs" --paginate \
    --jq '.check_runs[] | select(.conclusion=="failure") | "  \(.name)"'
done
```

That covers push-triggered checks only. **Post-deploy suites hang off a
separate chain and will NOT appear above** — a green push run does not mean
the branch is healthy. Check them too:

```bash
for WF in post-deploy.yml post-push.yml deploy-staging.yml deploy-dev.yml; do
  gh run list --workflow "$WF" --limit 3 \
    --json databaseId,status,conclusion,headBranch,headSha,createdAt \
    --jq ".[] | \"$WF\t\(.conclusion // .status)\t\(.headBranch)\t\(.headSha[0:10])\""
done
```

`post-deploy.yml` fans out to API regression (Bruno), Storybook publishes,
etc. Its jobs are reached via `gh run view <id> --json jobs`, and a failure
there is often **environmental** (expired CI seed-user credentials, a
missing permission) rather than a code defect — those are reported to the
user, never "fixed" by weakening the check.

Present the findings as a compact list — branch, suite, how many
tests/jobs, and whether it looks like code or environment — then start on
all independent code failures. Ask (AskUserQuestion) only when the
failures conflict or the target is genuinely unclear.

## 1. Get the failing run — SHA-specific, not `gh run list`

`gh run list` has returned stale data. Anchor on a commit SHA instead:

```bash
SHA=$(git rev-parse HEAD)   # or the SHA the user handed you
gh api "repos/{owner}/{repo}/commits/$SHA/check-runs" --paginate \
  --jq '.check_runs[] | select(.conclusion=="failure") | "\(.name)\t\(.details_url)"'
```

This returns one row per failing job/shard directly (e.g. `UI tests / UI
tests (shard 2/4)`), no separate run→jobs lookup needed. If the user hands
you a run URL (`…/actions/runs/<id>`), skip straight to:

```bash
gh run view <id> --json jobs --jq '.jobs[] | select(.conclusion=="failure") | "\(.name)\t\(.databaseId)"'
```

**Note:** `pr-checks.yml` (the actual PR gate — Tier 1/2/3 + UI tests) has
no `workflow_dispatch` trigger. You cannot manually re-run it standalone —
a `git push` is the only way to re-trigger it. (`post-push.yml` and
the reusable PR-check workflows with a `workflow_dispatch` input *can* be
dispatched by hand, but that's for manual debugging off-PR, not for
re-verifying this fix.)

For each failing row, pull its log:

```bash
gh run view <run-id> --log-failed --job <job-id> | tail -200
```

## 2. Fan out — one read-only subagent per failing shard

Spawn all failing shards **in parallel, in a single message**, one
subagent per shard. Subagents are **read-only analysts** — they never
touch the working tree. Parallel writers into the shared primary repo have
entangled uncommitted work before (`feedback_commit_before_shared_tree_subagent`);
only the coordinator (§ 3) edits files.

Each subagent gets:
- the shard's failed-job log (`gh run view --log-failed --job <id>`)
- `git log --oneline -20 -- <paths the shard covers>` plus `git show` for
  any of those commits that look relevant — recently-merged PRs are the
  #1 cause of a stale test or a floated dependency
- this mandate, verbatim:

> Root-cause this failing shard. Check, in order: (1) stale test —
> did a schema/type/component contract change, leaving this test
> asserting the old shape? (2) lint/format-only — note it, the autofix
> workflow may already have superseded it. (3) stale UI/e2e spec — a UI
> PR merged without updating `e2e/ui/`; diff the recently-merged PRs'
> `src/` changes against this spec's assumptions (removed fields, new
> gates, new buttons breaking substring locators). (4) type error. (5)
> genuine logic regression. (6) deps PR — lockfile/package.json changed;
> check for a floated caret range or a playwright-version/container-tag
> mismatch.
>
> Produce a minimal fix as a **unified diff** (do not edit files) plus a
> **one-line explanation** of the actual root cause. You are forbidden
> from running any build or test suite, local or otherwise — reason from
> the log and the diffs you're given, not from re-running anything.

## 3. Coordinator: merge, resolve overlaps

One coordinator agent (you, or a dedicated subagent) collects every
shard's `{root_cause, files, diff}`:

1. Apply each diff. If two shards propose diffs touching the same
   file/region, resolve by hand — prefer the more targeted change,
   re-read the file to confirm both root causes are actually addressed.
2. `git diff --stat` — confirm only in-scope files changed.

## 4. Verify — targeted only, strict timeout

```bash
timeout 180 pnpm check
timeout 180 pnpm --filter=<pkg> test <specific-failing-file>   # per shard
```

No full-repo `pnpm test`, no build, no e2e. If a shard's failure has no
locally-runnable equivalent (e.g. some roadmap UI walks can't repro
locally even in dev mode), skip local verification for that shard and say
so in the output table — CI is the check.

## 5. Push and let CI verify

```bash
git add -p                     # stage only in-scope files; confirm nothing unrelated
git commit -m "fix(ci): <what was actually wrong, per shard>"
git push
```

**Gate:** only push directly if the branch is a feature branch with an
open PR (`gh pr view --json number,state`). A push straight to
`dev`/`staging` must pass UI tests *before* pushing
(`feedback_ui_tests_after_push_feature_branch_only`) — since this command
explicitly cannot run UI tests locally, it must **stop and ask** before
pushing to an integration branch rather than push autonomously.

## 6. Poll — bounded, foreground, no orphaned processes

```bash
timeout 600 gh run watch <run-id> --exit-status --interval 60
```

If you need custom backoff instead of `gh run watch`'s fixed interval, poll
in the foreground with an explicit cap — never `run_in_background`, never
a bare `sleep`-loop with no bound:

```bash
for wait in 15 30 60 60 60 120 120; do
  status=$(gh run view <run-id> --json status,conclusion --jq '.status')
  [ "$status" = "completed" ] && break
  sleep "$wait"
done
gh run view <run-id> --json status,conclusion
```

**`gh run list --commit <sha>` can return EMPTY for ~2 minutes after a push
while the run is already live.** Don't conclude "no run was triggered" from
it. `gh api "repos/{owner}/{repo}/commits/<sha>/check-runs"` sees the run
immediately and is the reliable query; use `gh run list --workflow <wf>
--limit 5` to recover the run id.

Hard cap ~10 minutes total. Never leave a `gh run watch` or polling loop
running in the background — it's a foreground blocking call by
construction here, so there is nothing to kill on exit. If the run is
still in progress when the cap is hit, report the in-progress state rather
than waiting further.

## Output

Finish with a compact table, one row per shard:

| Shard | Root cause | Files changed | CI status |
|---|---|---|---|

## Guardrails

- **Root cause, not suppression.** Never `--no-verify`, never delete/skip a
  test to make CI pass, never add a silent-pass guard (test-value.md).
- **Check scope before pushing.** Print staged files; unstage unrelated
  files and commits, push only the in-scope ones, and report what was left out.
- **Don't "fix" the intentional.** Sequential Stripe calls and FE/BE Zod
  duplication are deliberate (CLAUDE.md) — leave them.
- **Handler files aren't unit-tested** — if a test targets a Lambda handler
  file, fix the underlying domain service/repo instead (test-value.md).
- **Subagents never edit files or run builds/tests** — they return diffs
  and explanations only; the coordinator is the sole writer.
- **Spend GitHub API calls once per wait.** One `gh run watch <id> --interval 60` per run, never a
  `gh pr checks --watch` plus parallel `gh run list/view` polls, and read job logs once at completion. After a 403,
  check `gh api rate_limit` and sleep until `reset` instead of retrying (the 5000 requests/hour cap killed the watcher twice).
- **Post-Push cancels itself.** `cancel-in-progress` means a later push to staging cancels the earlier run: watch the
  run for the current staging head, and treat `cancelled` as superseded, not failed.
- **A run that skips the suite never shares a cancel-in-progress group with runs that execute it.** Give back-port merges (and docs-only pushes) their own concurrency group suffix, or a cheap skipped run cancels the real run it replaces.
- **A new workflow file cannot be dispatched until it is on the default branch,** and `workflow_dispatch` inputs are also read from it (422). Dispatch an existing default-branch orchestrator at the branch ref and gate branch-only jobs on `event_name`.
