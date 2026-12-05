---
name: leo-backport-base
description: Use when the base branch must be merged back into the integration branch after a squash, a hotfix or a release (a real merge commit, in a temporary worktree). Needs an `Integration branch` key.
disable-model-invocation: true
---

# Back-port the base branch
Roles come from the repo's `## Orchestrator` section (`leo-vocabulary`): `<base>` is `Base branch`, `<integ>` is `Integration branch`. No `Integration branch` set: say there is nothing to back-port and stop.

Use a real merge commit, never a squash. Run every step from the primary repo with absolute paths. Stop and report if any step fails; never force-push; never stash.

## Steps

1. **Location and clean tree.** `git rev-parse --abbrev-ref HEAD` and `git status --porcelain`. The merge always runs in a temporary worktree (step 3), so a dirty tree or `<integ>` checked out elsewhere never blocks it. Name the dirty files in the report and never touch them.
2. **Divergence.** `git fetch origin`; count `git rev-list --count origin/<integ>..origin/<base>` and the reverse; show `git log --oneline --no-decorate origin/<integ>..origin/<base>`. When `<base>` is 0 ahead, stop: nothing to back-port.
3. **Sync `<integ>` in a temporary detached worktree**, never by checking it out in the primary checkout: `git worktree add --detach <Worktrees folder>/backport origin/<integ>`; on failure stop and report instead of reconciling. With `Typecheck policy` `pre-push hook`, install dependencies there with the repo's `Install command` before the push (a bare worktree fails the hook); never `--no-verify`.
4. **Merge.** `git merge --no-ff --no-squash origin/<base> -m "Merge <base> into <integ> (back-port)"`. On conflict, stop, list the conflicted files and hand back.
5. **Push and verify.** `git push origin HEAD:<integ>` from that worktree, then remove it; confirm with `git log --oneline -3 origin/<integ>`.

## Report

Report the final `origin/<integ>` tip and the number of commits brought over.
