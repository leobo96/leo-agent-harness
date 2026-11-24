# Branches and merges

## Merge shape follows branch shape
- **Long-lived into long-lived** (promotion, back-port, either direction; only when the Orchestrator section sets an Integration or Release branch): merge commit (`gh pr merge --merge`). Squashing collapses shared history and causes spurious divergence on the next promotion.
- **Feature or hotfix branch into its base**: `git rebase --onto origin/<base> origin/<other-long-lived>` so only your commits replay, then squash. Squashing a branch carrying the other long-lived branch's commits is the real danger.
- **Hotfix**: verify `git log origin/<base>..HEAD` shows only your commits; re-verify on the base with the root check (`Typecheck command`; it may run more tasks than the other branch, so green elsewhere does not carry); `--force-with-lease`, `gh pr edit --base`, squash.
- **Back-port = merge** (`git merge --no-ff origin/<base>` into the integration branch), never cherry-pick (a divergent duplicate). A base-only commit is absent downstream, so the bug looks unfixed there: always flag the need and offer to do it.
- **Never force-push a shared long-lived branch to unwind a mistake**; recover with a fast-forward or a new commit.

## Before landing a fix on branch X
- Branch is a dedicated fix branch off `origin/X`. `merge-base --is-ancestor origin/X HEAD` alone is not proof (another branch satisfies it through periodic merges).
- Check the buggy code exists on X (`git log X -- <file>`). If not, the fix depends on an unpromoted PR: say so and ask instead of merging broadly.
- If the branch fails the base check and the user still wants to proceed, ask; do not auto-create a branch.
- `gh run view <id> --json headSha` when a CI failure looks impossible: the branch may have moved.
- Direct push to the base branch: base the work on `origin/<branch>`, cherry-pick only the scoped commit, never push the local integration branch HEAD (drags the backlog), check `git log origin/<branch>..HEAD`, push `HEAD:<branch>`, eyeball the `To` line.

## Rebasing onto a divergent base
- Scope what the base changed in your area first (`git log --oneline <base> -- <dirs>`, `git show <base>:<file>`); it may already implement your feature differently. Decide redundant vs novel and tell the user before grinding conflicts.
- Tip-level diffs do not prove touched files match: `git diff origin/<a> origin/<b> -- <your files>`. `--onto` can auto-merge into a semantic conflict with no markers (two `const header`); run the root check (`Typecheck command`) and touched tests right after.
- Blanket `git add` across repeated `--amend` cycles sweeps the base's newer files in as deletions. Before the first push audit `git diff --name-only origin/<base> HEAD`; restore strays with `git checkout origin/<base> -- <files>`.
- **Bring a feature branch current by rebase, never by merging the base:** the PR Files tab lists merge-brought files even at net-zero diff. In a rebase, HEAD/ours is the base and incoming is your commit (swapped vs a merge).

## Is it landed?
- **Never judge "landed" by `git diff base..branch` size** against a moving base: the base's newer commits show as the branch's deletions. Use `git rev-list --count origin/<base>..<branch>` (0) plus `merge-base --is-ancestor`; for a squash, `git diff --name-only <branch> origin/<base>` empty or the named squash commit in the base log; `git cherry` is squash-tolerant but rebase-fooled, so corroborate.
- Wrong or empty branch names give silent zeros; after a quoting mishap re-run before trusting a 0. In zsh a `$VAR` holding a branch list does not word-split; iterate from a file (`while read -r br`) or an array.

## Umbrella PRs for multi-PR work
- **Independently deployable PRs**: an umbrella branch off the base branch with a draft umbrella PR, and one draft sub-PR per change based on the umbrella. The umbrella body holds the overview: sub-PRs, deploy prerequisites, what was skipped.
- **"Ship" a sub-PR = squash into the umbrella**, never retarget it. Skip back-port, promotion and ticket steps there; the umbrella owes them. Never delete the umbrella branch during cleanup. Detect a sub-PR by its base: not a long-lived branch, and itself the head of an open PR.
- **One umbrella worktree; each sub-PR coder works in its own detached worktree off the umbrella branch.** Flow per sub-PR: the coder creates its own detached worktree off the umbrella branch (`git worktree add --detach <worktrees dir>/<umbrella>-<sub> <umbrella branch>`), does NOT run the install command (`Package manager`) and runs NO checks (the umbrella runs them after landing), commits with hooks off (`git -c core.hooksPath=/dev/null commit`, explicit paths: the pre-commit hook needs dependencies; this exception covers only these detached worktrees), pushes `git push origin HEAD:refs/heads/<sub-branch>`, opens the draft sub-PR into the umbrella, then lands it (below) and removes the worktree. Landing, one at a time: take the lock `mkdir <umbrella worktree>/../.<umbrella>.land-lock` (retry every few seconds until it succeeds; remove it when done), then in the umbrella worktree `git merge --squash origin/<sub>`, commit, verify `git diff origin/<sub> HEAD` is empty, `gh pr close --delete-branch`. Cleanup is the coder's duty and happens only after a verified landing: `cd` to the repo root, `git worktree remove --force <detached path>`, confirm with `git worktree list`. If landing fails, leave the worktree and report. The orchestrator pushes the umbrella once, after running the filtered checks there (pre-push hook included). The umbrella worktree is where checks run (it has dependencies): the orchestrator runs each landed sub-PR's related tests and the filtered type check there, and sends a red result back to the coder before the next landing.
- **Group by deploy, not topic.** All web-only changes share one umbrella; anything needing a backend deploy gets its own.
- **Deploy-ordered PRs** (needs a secret, env var or another service first) get a `HOLD` label and target the base branch directly, runbook in their own body. This is a default: flag the ordering once, then follow the user's call.
- **Landing a draft sub-PR into an umbrella:** GitHub cannot merge a draft and `gh pr ready` fires CI, so `git merge --squash origin/<sub>` in the umbrella worktree, push, verify an empty diff vs the sub branch, then `gh pr close --delete-branch`; the sub-PR ends CLOSED, not MERGED. Never rename a branch with an open PR (it closes the PR).

## Direct pushes of test and CI fixes
- A verified fix to a test, test-runner or CI config, or a red CI run on a shared branch may be fast-forward pushed to the red branch without a PR, then back-ported if the branch is the base branch and an Integration branch is set. Scope covers every test/story/CI fix; a fix whose only purpose is turning a run green counts even when it touches source. Product-behavior changes still use a draft PR.
- Verify first (root check (`Typecheck command`), branch CI via `workflow_dispatch` on a scratch branch is fine). Detached worktree at `origin/<red branch>`, confirm ancestor, `git push origin HEAD:<red branch>`, never force, eyeball the `To` line. An already-open PR for the fix is rebased, pushed, then closed with a one-line comment. This overrides a skill's "stop and ask before pushing" gate for this case only.
- **Deferring UI tests until after push is feature-branch-only.** A direct push to a shared branch must be green locally first; no gate exists after it.
