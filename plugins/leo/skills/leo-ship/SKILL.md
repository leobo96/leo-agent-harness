---
name: leo-ship
description: Use when asked to ship or merge and clean up a PR: opens the PR if none exists, runs the local gates, squash-merges, cleans up branch and worktree, back-ports, opens the draft promotion PR and documents the work in the tracker.
disable-model-invocation: true
---

# Ship a PR

Ship a **feature** PR end to end. `$ARGUMENTS` is the PR number (or nothing: infer it from the current branch, opening the PR first when the branch has none). Roles come from the repo's `## Orchestrator` section (`leo-vocabulary`): `<base>` is `Base branch`, `<integ>` is `Integration branch` (optional), `<release>` is `Release branch` (optional), plus `Tracker`, `Status after base merge`, `Typecheck command`, `Related-test command`. A missing role means skip the step that needs it and say so.

Invoking this skill **is** the merge consent. It is equally the consent to commit, push and open the PR when none exists (step 2), to take a draft PR out of draft, to run the `<base>` to `<integ>` back-port when the base owes one (step 7), to open the promotion PR as a draft when none is open (step 7b, never ready or merge it), to rebase and lease-push an umbrella's other stacked sub-PRs after a sub-PR squash (step 6b), and to create or update the PR's tracker issue and move it to `Status after base merge` (step 8). Creating a tracker project or attaching to an existing one is NOT covered: step 8 asks. Everything else stops and reports.

## Guard rails
- **Feature PRs only.** Never squash a long-lived branch pair: `<integ>` to `<base>` and `<base>` to `<release>` use `--merge` (a real merge commit). A PR whose head is `<integ>`, `<base>` or `<release>` stops with a line saying so.
- **Base is `<base>` by default.** `<integ>` only when told; never `<release>`. When the base owes a back-port, run it; do not refuse the PR. An existing PR based on `<integ>` is retargeted to `<base>` (`gh pr edit <n> --base <base>`) unless the developer said to keep it. A PR based on `<release>` stops: that promotion is a real merge, not a squash.
- **Umbrella sub-PRs ship into the umbrella.** A base that is none of those branches but is itself the head of an open PR into `<base>` is an umbrella branch: squash the sub-PR into it, never retarget it. Skip the back-port and promotion steps (the umbrella owes them on landing); step 8 documents the sub-PR but leaves its status alone. Never delete the umbrella branch or its worktree in step 6. After the merge, tick the sub-PR in the umbrella PR body and rebase the umbrella's other stacked sub-PRs (step 6b). Shipping the umbrella itself is a normal `<base>` ship.
- **PRs open as drafts** (`gh pr create --draft`) unless told otherwise. Absolute paths everywhere (`git -C <primary repo path>`); the shell's cwd reverts between calls.
- **Never a bare force-push.** The only history rewrites are step 4's rebase and step 6b's sub-PR rebases, each pushed with `--force-with-lease=<branch>:<expected-sha>`. Branch and stash rules: `leo-git-and-release-workflow`, Git safety.
- **Error-monitoring issues the shipped work fixes:** with a `Release branch`, leave them open and linked: `leo-promote` resolves them once the release deploy is green. Without one, resolve them yourself now (resolved in next release, reason = PR and tracker ID) when `Error monitoring` is set (`leo-triage-sentry-prod`); the ship is the consent.

## 1. Sweep every worktree
Both the primary tree (the back-port) and the PR's own worktree must be clean, and a dirty unrelated worktree is worth naming before it surprises a later step.
- `git -C <primary repo path> worktree list`, then `git -C <each path> status --porcelain`.
- Report every dirty tree with its exact files. Stop only when the PR's own worktree is dirty (it blocks cleanup in step 6). A dirty primary repo does not stop the run: step 7 back-ports from a temporary worktree. Never stash to clear a tree.

## 2. No open PR yet? Commit and open one first
Read `references/open-pr.md` before working on this topic.

## 3. Local gates
Per `Typecheck policy`: with `gates` or `every change`, run the repo's `Typecheck command` from the repo root (never a per-package variant that would miss cross-package breakage); with `pre-push hook`, skip it, since the hook runs it on push. Then run the `Related-test command` for the change, in the foreground with a long timeout. Do not start a full production build or a long local e2e run to reproduce a CI failure: push and let CI verify. A red result still opens the draft PR, but the checks line in the report stays `❌` and names what failed.

## 4. Resolve the PR and read its state
`gh pr view $ARGUMENTS --json number,title,state,isDraft,baseRefName,headRefName,headRefOid,mergeable,mergeStateStatus,commits`. For an umbrella sub-PR record `headRefOid` as `MERGED_TIP` and fetch its branch now: step 6b cuts the other sub-PRs at that SHA after the branch is gone.

Stop with one `❌ <reason>` line when `state` is not `OPEN` (a `MERGED` PR is not a cue to open a replacement; skip to step 6 if the branch still exists), when the head is a long-lived branch, or when `mergeable` is `CONFLICTING` and the conflict is semantic (the base implements the same behavior differently, or it is unclear): name it and stop. A mechanical conflict follows the rebase rule in `leo-git-and-release-workflow` § Rebase and force-push. A draft is marked ready (`gh pr ready <n>`, report `marked ready`).

Check how far behind the base the branch is: `git -C <primary repo path> rev-list --count HEAD..origin/<baseRefName>`. Above 10, rebase in the branch's own worktree (never the primary tree) onto `origin/<baseRefName>` and push with `--force-with-lease`, re-fetching immediately before the push. A mechanical conflict follows `leo-git-and-release-workflow` § Rebase and force-push; a semantic or unclear one stops: `❌ rebase conflict (<files>) -> resolve manually`. Never rebase a branch another PR is stacked on (`gh pr list --state open --base <headRefName>` non-empty) unless it is an umbrella sub-PR (step 6b); use `leo-rebase-stacked-pr`.

## 5. Wait for checks, then merge
Read `references/wait-and-merge.md` before working on this topic.

## 6. Clean up branch and worktree
Read `references/cleanup.md` before working on this topic.

## 6b. Rebase the umbrella's other sub-PRs (umbrella sub-PR only)
After the squash of an umbrella sub-PR, replay only the other stacked sub-PRs' own commits and lease-push them: read `references/umbrella-rebase.md` and run it in full; skipping it leaves stale SHAs that conflict at the next squash.

## 7. Back-port if the base owes one
Squash-merging into `<base>` leaves the commit absent from `<integ>`. With an `Integration branch` and base `<base>`, run the back-port now: invoking this skill is the consent. Follow `leo-backport-base` step by step; it merges all of `origin/<base>` into `<integ>` with a real merge commit and pushes. A dirty primary tree is not a stop (it routes through a temporary worktree). On a merge conflict or a rejected push emit `❌ back-port stopped (<reason>) -> run /leo-promote manually`; never resolve a back-port conflict blind. Report `✅ back-ported <base> -> <integ> (N commits, <sha>)`, and when N exceeds this PR's one commit say `incl. this PR`. Base `<integ>` means `✅ no back-port owed`; an umbrella branch means `✅ no back-port owed (umbrella #<n> owes it on landing)`; base `<release>` means `❌ back-port owed to BOTH <base> and <integ>`, flag only.

## 7b. Open the promotion PR if none is open (base `<base>`, with a `Release branch`)
After the back-port, open the promotion PR as a draft if none is open, never ready or merge it: read `references/promotion-pr.md` for the exact flow.

## 8. Document in the tracker
After a successful merge, create or update the PR's tracker issue and move its status (8a to 8d: multi-PR detection, find or create the issue, project, status). Read `references/tracker-documentation.md` before touching the tracker; creating or attaching to a project still asks.

## Report
Read `references/report-format.md` before reporting.
