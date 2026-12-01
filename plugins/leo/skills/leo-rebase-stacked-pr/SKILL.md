---
name: leo-rebase-stacked-pr
description: Use when a PR is CONFLICTING and must be rebased (rebasing the lower branch of a stack silently closes the upper PR), or when a feature branch and its PR must move to another base (rebase --onto, retarget). Safe order, recovery and verification.
---

# Rebasing a PR that has another PR stacked on it

## The failure this prevents

Force-pushing a rebased branch that another PR uses as its **base** makes GitHub
mark that upper PR **MERGED** — not closed, *merged* — with a `mergedAt`
timestamp. Its commits are NOT on the new base. The PR cannot be reopened and
cannot be retargeted (`Cannot change the base branch of a closed pull request`).

The work survives only in the local branch ref. If that worktree had been
pruned first, it would be gone.

## Check before touching anything

```bash
gh pr list --state open --json number,headRefName,baseRefName \
  --jq '.[] | select(.baseRefName | test("^(<base>|<integration>|<release>)$") | not)'
```

Any row here is a stacked PR. Note which branch is whose base.

## Safe order

1. **Rebase the LOWEST branch first** (the one based on the base or integration branch from the Orchestrator section).
2. **Immediately rebase every branch stacked on it**, before anything else:
   ```bash
   git -C <worktree> rebase --onto origin/<base-branch> <old-base-sha> <upper-branch>
   ```
   `<old-base-sha>` is the base branch's tip *before* the rebase — read it from
   the upper branch's own log, it is the commit its first own commit sits on.
3. Force-push the upper branch too.

Skipping step 2 is what strands the work.

## Recovery when the upper PR is already MERGED-but-empty

1. **Do not delete any worktree or local branch.** The commits exist only there.
   `git log --oneline <upper-branch>` confirms it.
2. Rebase as in step 2 above — the commits replay cleanly if the conflict was
   in the lower branch.
3. Verify the work is actually present, not just that the rebase exited 0:
   ```bash
   git ls-tree -r --name-only origin/<branch> -- <a path the work created>
   ```
   Empty output = the commits are not there. This is the check that catches a
   silent loss; a green `git rebase` says nothing about it.
4. Force-push. If the remote branch was deleted when GitHub closed the PR,
   `--force-with-lease` fails with `stale info` — confirm with
   `git ls-remote --heads origin <branch>` (empty), then a plain `git push` (no force).
5. Open a **replacement** PR. The old one is unrecoverable. Say in the body that
   it replaces #N and why, so the closed-as-merged PR doesn't read as shipped.

## Rebase mechanics

- Rebase in a **dedicated worktree**, never the primary tree and never the
  worktree holding a different branch.
- A fresh worktree has no `node_modules` — the repo's frozen install (`Install command`)
  before any verification, or every check fails for the wrong reason.
- Resolve conflicts by checking who **consumes** the disputed symbol on the new
  base, not by preferring a side:
  ```bash
  grep -rn "<symbol>" <worktree>/apps --include=*.ts | grep -v "<the module itself>"
  ```
  A symbol your branch deleted may have gained a consumer on the base while you
  worked. Keep it; delete only what your change genuinely replaced.
- Verify before force-pushing — a hand-resolved conflict is unproven code:
  the repo's `Typecheck command` run in the worktree (uncached, scope per `Typecheck policy`), then the suite.
- Force-push rule: `leo-git-and-release-workflow` § Git safety.

## After the merge

`gh pr merge --squash --delete-branch` often fails the LOCAL branch delete
(`cannot delete branch … used by worktree`) while the merge itself succeeded.
Verify with `gh pr view <n> --json state,mergeCommit` — do not re-merge. The
remote branch may also survive that failure; check
`git ls-remote --heads origin <branch>` and `git push origin --delete` it.

## Also covers
- **Retarget a branch and its PR:** When a feature branch and its open PR must move to another base: read `references/retarget-branch.md`.
