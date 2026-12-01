---
name: leo-px-backport-staging-dev
description: Use when origin/staging must be back-ported into dev with a no-squash merge commit and pushed.
disable-model-invocation: true
---

Back-port `origin/staging` into `dev` using a real merge commit (never squash) —
the required convention for the long-lived dev↔staging branches.

Run every step from the primary repo with absolute paths. Stop and report if any
step fails; never force-push. Staging rules: `leo-git-and-release-workflow` § Git safety.

1. **Verify location + clean tree.** `git rev-parse --abbrev-ref HEAD` and `git status --porcelain`. If the working tree is dirty (or `dev` is checked out elsewhere), don't stop and don't stash — run steps 3–5 in a temporary worktree instead: `git worktree add --detach <repo>/.claude/worktrees/backport-staging origin/dev`, merge there, `pnpm -C <tmp> install --frozen-lockfile --prefer-offline` (the pre-push hook needs it), push with `git -C <tmp> push origin HEAD:dev`, then `git worktree remove` it. Name the dirty files in the report; never touch them.

2. **Fetch + inspect divergence.**
   - `git fetch origin`
   - commits staging has that dev lacks: `git rev-list --count origin/dev..origin/staging`
   - commits dev has that staging lacks: `git rev-list --count origin/staging..origin/dev`
   - Show the incoming commits: `git log --oneline --no-decorate origin/dev..origin/staging`
   - If staging is 0 ahead of dev, STOP — nothing to back-port.

3. **Sync local dev to remote.**
   - `git checkout dev`
   - `git pull --ff-only origin dev` — fails loudly if local dev diverged; if it errors, STOP and report rather than reconciling silently.

4. **Merge (no squash, explicit merge commit).**
   `git merge --no-ff --no-squash origin/staging -m "Merge staging into dev (back-port)"`
   - If the merge conflicts, STOP, list the conflicted files, and hand back to me — do not resolve blind.

5. **Push + verify.**
   - `git push origin dev`
   - Eyeball the `To … dev` line and confirm the merge commit landed: `git log --oneline -3 origin/dev`.

Report the final `origin/dev` tip and the count of commits brought over.
