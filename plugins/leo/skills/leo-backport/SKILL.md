---
name: leo-backport
description: Use when the base branch must be back-ported into the integration branch with a no-squash merge commit and pushed, for example after a hotfix landed on the base branch. Skips when the repo sets no `Integration branch`.
disable-model-invocation: true
---

# Back-port the base branch into the integration branch

Roles come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`): `<base>` is `Base branch`, `<integ>` is `Integration branch`. No `Integration branch` set: say there is nothing to back-port and stop.

Use a real merge commit, never a squash. Run every step from the primary repo with absolute paths. Stop and report if any step fails; never force-push; never stash.

## Steps

1. **Location and clean tree.** `git rev-parse --abbrev-ref HEAD` and `git status --porcelain`. When the tree is dirty, or `<integ>` is checked out elsewhere, run steps 3-5 in a temporary worktree: `git worktree add --detach <repo>/.claude/worktrees/backport origin/<integ>`, merge there, install dependencies with the repo's `Install command` if the pre-push hook needs it, push with `git -C <tmp> push origin HEAD:<integ>`, then remove the worktree. Name the dirty files in the report and never touch them.
2. **Divergence.** `git fetch origin`; count `git rev-list --count origin/<integ>..origin/<base>` and the reverse; show `git log --oneline --no-decorate origin/<integ>..origin/<base>`. When `<base>` is 0 ahead, stop: nothing to back-port.
3. **Sync local `<integ>`.** `git checkout <integ>` then `git pull --ff-only origin <integ>`; on failure stop and report instead of reconciling.
4. **Merge.** `git merge --no-ff --no-squash origin/<base> -m "Merge <base> into <integ> (back-port)"`. On conflict, stop, list the conflicted files and hand back.
5. **Push and verify.** `git push origin <integ>`; confirm with `git log --oneline -3 origin/<integ>`.

## Report

Report the final `origin/<integ>` tip and the number of commits brought over.
