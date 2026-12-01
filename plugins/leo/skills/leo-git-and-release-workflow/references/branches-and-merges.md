# Branches and merges

## Merge shape follows branch shape
- **Long-lived into long-lived** (promotion, back-port, either direction; only when the Orchestrator section sets an Integration or Release branch): merge commit (`gh pr merge --merge`). Squashing collapses shared history and causes spurious divergence on the next promotion.
- **Feature or hotfix branch into its base**: `git rebase --onto origin/<base> origin/<other-long-lived>` so only your commits replay, then squash. Squashing a branch carrying the other long-lived branch's commits is the real danger.
- **Hotfix**: verify `git log origin/<base>..HEAD` shows only your commits; re-verify on the base with the root check (`Typecheck command`, per `Typecheck policy`; it may run more tasks than the other branch, so green elsewhere does not carry); `--force-with-lease`, `gh pr edit --base`, squash.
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
- **One umbrella worktree; each sub-PR coder works in its own detached worktree off the umbrella branch.** Flow per sub-PR: the coder creates its own detached worktree off the umbrella branch (`git worktree add --detach <worktrees dir>/<umbrella>-<sub> <umbrella branch>`), does NOT run the install command (`Install command`) and runs NO checks (the umbrella runs them after landing), commits with hooks off (`git -c core.hooksPath=/dev/null commit`, explicit paths: the pre-commit hook needs dependencies; this exception covers only these detached worktrees), pushes with hooks off too (`git push --no-verify origin HEAD:refs/heads/<sub-branch>`: the pre-push typecheck hook needs dependencies; this exception covers only these detached worktrees), opens the draft sub-PR into the umbrella, then lands it (below) and removes the worktree. Landing, one at a time: take the lock `mkdir <umbrella worktree>/../.<umbrella>.land-lock` (retry every few seconds until it succeeds; remove it when done), then in the umbrella worktree `git merge --squash origin/<sub>`, commit, verify `git diff origin/<sub> HEAD` is empty, `gh pr close --delete-branch`. Cleanup is the coder's duty and happens only after a verified landing: `git -C <repo root> worktree remove --force <detached path>`, confirm with `git worktree list`. If landing fails, leave the worktree and report. The orchestrator pushes the umbrella once, after running the filtered checks there (pre-push hook included). The umbrella worktree is where checks run (it has dependencies): the orchestrator runs each landed sub-PR's related tests and the filtered type check there, and sends a red result back to the coder before the next landing.
- **Group by deploy, not topic.** All web-only changes share one umbrella; anything needing a backend deploy gets its own.
- **Deploy-ordered PRs** (needs a secret, env var or another service first) get a `HOLD` label and target the base branch directly, runbook in their own body. This is a default: flag the ordering once, then follow the user's call.
- **Landing a draft sub-PR into an umbrella:** GitHub cannot merge a draft and `gh pr ready` fires CI, so `git merge --squash origin/<sub>` in the umbrella worktree, push, verify an empty diff vs the sub branch, then `gh pr close --delete-branch`; the sub-PR ends CLOSED, not MERGED. Never rename a branch with an open PR (it closes the PR).

## Direct pushes of test and CI fixes
- A verified fix to a test, test-runner or CI config, or a red CI run on a shared branch may be fast-forward pushed to the red branch without a PR, then back-ported if the branch is the base branch and an Integration branch is set. Scope covers every test/story/CI fix; a fix whose only purpose is turning a run green counts even when it touches source. Product-behavior changes still use a draft PR.
- Verify first (root check (`Typecheck command`, per `Typecheck policy`), branch CI via `workflow_dispatch` on a scratch branch is fine). Detached worktree at `origin/<red branch>`, confirm ancestor, `git push origin HEAD:<red branch>`, never force, eyeball the `To` line. An already-open PR for the fix is rebased, pushed, then closed with a one-line comment. This overrides a skill's "stop and ask before pushing" gate for this case only.
- **Deferring UI tests until after push is feature-branch-only.** A direct push to a shared branch must be green locally first; no gate exists after it.

## Branch and release flow

- **Check the PR base before opening it**, and verify with `gh pr view --json baseRefName` before a squash-merge. Feature PRs target the base branch.
- **When a Release branch is set, release PRs go base to release, as drafts.** Never merge one or mark it ready unless explicitly told to.
- **Wait for CI to finish before merging** unless told to skip. If the repo's CI skips drafts, a draft has no check results: mark the PR ready when CI needs to run.
- **Back-port after every base-branch merge or direct push**, when an Integration branch is set, in the same turn and without waiting to be asked. Never abandon the back-port.
- **Check every worktree before work that will end in a merge**: `git worktree list`, then `git -C <path> status --porcelain` each; report dirty trees.
- **A dirty primary tree does not block a back-port**: use a temp worktree (`git worktree add --detach <tmp> origin/<integration>`, merge `origin/<base>`, install dependencies, `git push origin HEAD:<integration>`, remove it). Never touch, stash or commit dirty files.
- **After merge**: delete the remote and local branch, remove the worktree, kill any dev servers started from it.
- **Name PRs with a topic.** Never a bare `PR #NNN` or `#NNN` in a reply; add one or two words saying what it is about, e.g. `#4590 (retry on timeout)`, `#4615 (release promotion)`.
- **Keep PR descriptions true without asking.** When a description no longer matches its code, rewrite it (`gh pr edit --body`) and say so in one line.
- **One worktree per umbrella plan, and per change that fits a single PR, created by the orchestrator** (setup order: `worktrees-and-ci.md`). Use the harness's native worktree tool first (`EnterWorktree`), else `git worktree add` under the repo's worktrees folder (its CLAUDE.md names it). The primary tree stays on the base branch for merges and back-ports.
- **Coders work only in the worktree the brief names (absolute path and branch, "work only here") and never create one, except sub-PR coders in an umbrella,** who follow "One umbrella worktree" above. Parallel sub-PR coders are safe because each has its own worktree; the orchestrator keeps their planned file sets disjoint so landings do not conflict.
- **Finishing safety:** `worktrees-and-ci.md` (Finishing a worktree).
- **Tracker issues from any flow (e.g. a promotion or a ship flow):** with the Orchestrator section's `Tracker` set, invoke `leo-create-linear-issue` (the Linear flow; with another tracker, follow its equivalent) before the first `save_issue` and write the two-part body (TL;DR, body, `---`, the separator heading in the Issue language); never a collapsible `+++ Agent notes` section, and a bare PR list is not an issue.
- **Name a workflow only other workflows call** (`workflow_call`, never triggered on its own) with the `ops-` prefix in `.github/workflows`; a step sequence with no jobs, matrix or per-job timeouts is a composite action in `.github/actions` instead, because a reusable workflow cannot live there.
- **Never wait for CI on a sub-PR into an umbrella:** merge it on the local gates (filtered checks run in the umbrella after landing); full CI runs once, on the umbrella PR.
- **Work asked "on PR N" lands in PR N's umbrella branch as sub-PRs, never on a parallel umbrella merged in later.** A parallel base inflates the diff and needs a late merge of a stale branch.
- **"Push to the base branch" means a PR, not a direct push.** Commit on a feature branch, push it and open a PR against that base; only an explicit "push direct" allows pushing commits straight to it. When the wording is ambiguous, open the PR.
