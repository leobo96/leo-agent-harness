---
name: leo-hotfix
description: Use when a fix must reach production without waiting for the next integration-to-base promotion: checks the base branch against the integration branch first, branches the fix from the base branch, opens a draft PR into it, then back-ports. Needs an `Integration branch` in the repo's Orchestrator section.
disable-model-invocation: true
---

# Hotfix straight to the base branch

Roles come from the repo's `## Orchestrator` section (`leo-vocabulary`): `<base>` is `Base branch`, `<integ>` is `Integration branch`, `<release>` is `Release branch` when set. `$ARGUMENTS` is the issue keys or a short description. Use only when the developer says hotfix, base or prod; otherwise PRs go the normal route.

## 1. Scope the divergence first
- `git fetch origin <base> <integ> -q`, then `git merge-base --is-ancestor origin/<base> origin/<integ>` and `git rev-list --count origin/<base>..origin/<integ>`.
- `<base>` contained in `<integ>`: clean, proceed. `<base>` has its own commits: earlier hotfixes were never back-ported. Do not blind-rebase (`--onto` silently auto-merges them); report the divergence and ask how to proceed.
- Confirm the bug exists on `<base>`: it is older than `<integ>`, so a diagnosis on `<integ>` may not hold. Check the real lines with `git show origin/<base>:<path>`. A fix already there is dropped from scope.

## 2. Steps in references
Read the reference for the step you are on before you run it.
- Steps 2 and 3, worktree per PR from `<base>`, implement and verify on that base: `references/worktree-and-implement.md`
- Step 4, rebase an existing `<integ>`-based branch onto `<base>`: `references/rebase-existing-branch.md`
- Steps 5 and 6, push, open the draft PR, back-port after merge: `references/push-and-backport.md`

## 3. Consent boundaries
- Pushing the branch and opening the draft PR need no confirmation; invoking this skill is that consent. Everything else outward-facing stops and reports.
- Force-push (the rebase in step 4) follows the lease and stacked-branch rules in `leo-git-and-release-workflow` § Rebase and force-push; no confirmation on your own feature branch.
- Never `gh pr merge` and never `gh pr ready` without an explicit merge, ship or land instruction in this turn. A merge into the production path is the developer's call.
