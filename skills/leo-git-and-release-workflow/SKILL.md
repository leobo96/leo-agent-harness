---
name: leo-git-and-release-workflow
description: Use when committing, branching, rebasing, force-pushing, opening or merging a PR, promoting to the release branch, back-porting, waiting on or triaging CI, working with git worktrees, or running destructive or long-running git/shell commands.
---

# Git and release workflow

## Fallback flow (by roles)
This flow applies unless the repo's CLAUDE.md specifies its own flow, or the user has a personal preference for the base (saved memory or personal CLAUDE.md), which wins. It is described by three roles, named by the `## Orchestrator` section of the repo's CLAUDE.md (`- **Key:** value` lines):
- **Base branch:** where feature PRs land (the PR target).
- **Integration branch (optional):** a long-lived branch that must receive every base-branch merge.
- **Release branch (optional):** where production ships from.

If `Base branch` has no value, ask the user once via AskUserQuestion and suggest saving the answer under that key. Flows that need an Integration or Release branch (promotion PRs, back-port) apply only when the Orchestrator section sets it, and are skipped otherwise.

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
- **One worktree per umbrella plan, and per change that fits a single PR, created by the orchestrator.** Use the harness's native worktree tool first (`EnterWorktree`), else `git worktree add` under the repo's worktrees folder (its CLAUDE.md names it). Detect existing isolation first: inside a linked worktree already, reuse it (never nest); inside a submodule, treat it as a normal repo. After setup run the repo's install command (`Package manager`), then one narrow related check to confirm a green baseline before the first task. The primary tree stays on the base branch for merges and back-ports.
- **Coders work only in the worktree the brief names (absolute path and branch, "work only here") and never create one, except sub-PR coders in an umbrella:** a sub-PR coder in an umbrella creates its own detached worktree off the umbrella branch (`git worktree add --detach <worktrees dir>/<umbrella>-<sub> <umbrella branch>`), does NOT run the install command (`Package manager`) and runs NO checks (the umbrella runs them after landing), commits with hooks off (`git -c core.hooksPath=/dev/null commit`, explicit paths: the pre-commit hook needs dependencies; this exception covers only these detached worktrees), pushes `git push origin HEAD:refs/heads/<sub-branch>`, opens the draft sub-PR into the umbrella, then lands it (below) and removes the worktree. Parallel sub-PR coders are safe because each has its own worktree; the orchestrator still keeps their planned file sets disjoint so landings do not conflict. Landing, one at a time: take the lock `mkdir <umbrella worktree>/../.<umbrella>.land-lock` (retry every few seconds until it succeeds; remove it when done), then in the umbrella worktree `git merge --squash origin/<sub>`, commit, verify `git diff origin/<sub> HEAD` is empty, `gh pr close --delete-branch`. Cleanup is the coder's duty and happens only after a verified landing: `cd` to the repo root, `git worktree remove --force <detached path>`, confirm with `git worktree list`. If landing fails, leave the worktree and report. The orchestrator pushes the umbrella once, after running the filtered checks there (pre-push hook included). Details in `references/branches-and-merges.md` (Umbrella PRs).
- **Finishing safety.** Before removing anything, verify the tests on the merged result. Capture the repo root path before cleanup and `cd` to it (a removed worktree can be your cwd). Never remove a worktree with uncommitted or unpushed work: check `git -C <path> status --porcelain` and unpushed commits (`git -C <path> log @{u}..` or `origin/<branch>..HEAD`) first.
- **Tracker issues from any flow (e.g. a promotion, `leo-px-ship` step 8):** with the Orchestrator section's `Tracker` set, invoke `leo-create-linear-issue` (the Linear flow; with another tracker, follow its equivalent) before the first `save_issue` and write the two-part body (TL;DR, body, `---`, the separator heading in the Issue language); never a collapsible `+++ Agent notes` section, and a bare PR list is not an issue.
- **Name a workflow only other workflows call** (`workflow_call`, never triggered on its own) with the `ops-` prefix in `.github/workflows`; a step sequence with no jobs, matrix or per-job timeouts is a composite action in `.github/actions` instead, because a reusable workflow cannot live there.
- **Never wait for CI on a sub-PR into an umbrella:** merge it on the local gates (filtered checks run in the umbrella after landing); full CI runs once, on the umbrella PR.
- **Work asked "on PR N" lands in PR N's umbrella branch as sub-PRs, never on a parallel umbrella merged in later.** A parallel base inflates the diff and needs a late merge of a stale branch.

## Consent and pushing
- **Consent is for shared branches only** (the base branch and, when set, the integration and release branches): merging a PR into one, or pushing to one directly. Feature branches never need it: create, push, open, mark ready, and merge a stacked PR into another feature branch without asking.
- **One consent = one merge into a shared branch, in the current turn.** On consent wait for green, then squash. Consent from an earlier ship invocation expires once other turns intervene: stop at "CI green, ready to merge" and ask. Never auto-merge from a background CI notification.
- **A promotion PR (only when a Release branch is set) is the user's to merge.** Open it as a draft with a ships / risk / what-to-watch body and hand it over; never mark it ready or merge it, even after "safe enough". After the user reports the merge, verify the production deploy.
- **On a feature branch, "done" means pushed**, not committed; push follow-up commits without asking, new branches and PRs included.
- **A repo the user's personal CLAUDE.md marks as consent-free (the leo plugin repo, `leo-coding-preferences`) needs no consent**: when a session changes it, commit only your own edits (stage by explicit path or hunk, leave others' uncommitted changes) and push `main` straight away, never ask first.

## Rebase and force-push
- **Bring a feature branch current by rebasing, never by merging the base in.** Merge-brought files pollute the PR file list. Tag a recovery point first; verify with `git log --merges origin/<base>..HEAD` empty and an empty diff against the tag.
- **Rebase a PR onto its base once it is more than ~10 commits behind.**
- **Rebase feature branches autonomously, including a PR that went CONFLICTING because its base moved.** Resolve toward the base, audit `git diff --name-only origin/<base> HEAD` for strays, run the full root check (`Typecheck command`), then `--force-with-lease`. Never on shared branches. Stop on an unclear conflict or when the base implements the same behavior differently. In a rebase `ours` is the base.
- **`git fetch` immediately before any force-push**: the lease compares against your last fetch, so a stale one approves overwriting newer commits. If `merge-base --is-ancestor origin/<branch> HEAD` holds, plain `git push` suffices. Re-fetch after any multi-minute history operation.
- **After a rerere-assisted rebase**, diff the touched files and grep for duplicated blocks; rerere replays fingerprints, not correctness.
- **Rebase a conflicting Dependabot PR yourself** instead of waiting on `@dependabot rebase`: detached worktree off its branch, `git rebase` onto the base, take the base's lockfile and regenerate it with the package manager's lockfile-only install (`Package manager` key, e.g. `pnpm install --lockfile-only`), install, then `--force-with-lease=refs/heads/<branch>:<old-sha>` push.
- **When a pull or rebase brings in changed rules (skills, `CLAUDE.md`, `.claude/rules`, vendored plugin), run a full review of the branch diff against them** (one `leo-reviewer` pass): code written before the rules landed is checked against the new ones, not only the new commits.

## Git safety
Worktree/cwd drift and blanket `git add` have caused real accidents (a 206-file mis-push, deleted untracked files).
- **Absolute paths everywhere.** Bash cwd silently reverts between calls; prefer `git -C /abs/path <cmd>`. Background commands run from the primary repo, so use the package manager's directory flag with the absolute path (e.g. `pnpm -C /abs/worktree`). Lead long/background commands with `pwd`, but verify the tree from the tool's own banner path (e.g. the pnpm workspace line), not `pwd`.
- **Never `git add -A` / `-u` for scoped work**; stage explicit paths. After committing, eyeball `git show --stat HEAD`; `git add a b c` stages NOTHING if one pathspec doesn't match (e.g. a `git mv`-renamed path).
- **Before destructive git** (`rm`, `branch -D`, `worktree remove`, push): verify `pwd` and `git worktree list`, confirm merge status (including squash-merges), and eyeball the `To ... <branch>` line after push.
- **No `git stash` for "does this fail clean?" checks**: pop can restore an unrelated stash and cleanup then deletes untracked files. Use a temp `git worktree add`. The same ban applies under lint-staged, whose stash cycles silently revert in-progress edits.
- **Never read an exit code through a pipe or trailing `echo`.** `$?` after `A | B` is B's; after `A; echo "EXIT=$?"` it is echo's, so a failing check reads green. Run the command bare and read the tool's own exit report, grep the log for the failure signature (`error TS`, `Failed:`, `ELIFECYCLE`), or `set -o pipefail`. `${PIPESTATUS[0]}` only on its own line.
- **A fresh worktree needs the repo's offline frozen install (the Orchestrator section's install command, plus any untracked local config the repo's hooks need, copied from the primary repo) in the same command that creates it, before any commit or push:** the pre-commit and pre-push hooks run the lint and the root `Typecheck command`, and a bare worktree fails them with TS2307 "Cannot find module". This covers back-port, vendor-sync and hotfix temp worktrees too; never answer with `--no-verify`. The same-command rule covers every worktree you create, including a coder's feature worktree and a one-line rule edit: install before applying a patch or committing, and on a hook failure install and retry instead of bypassing.

## Polling and background jobs
- **Never poll with repeated no-op Bash calls.** Block on a single command: `gh run watch <id> --exit-status` for CI, a foreground run with a long timeout for tests.
- **Resolve CI runs by the pushed SHA**, never bare `gh run list` (stale runs): `gh run list --commit $(git rev-parse HEAD)`.
- **Use the CI wait.** Run the watch in the background and start the next chunk meanwhile, without asking: when the next PR in the series is already specified, begin it in a separate worktree (never on the branch under CI). Otherwise pick ONE concrete task (an open review comment, a dirty worktree, a ticket) and start it. Idle watching wastes wall-clock.
- **Check CI once at the end of multi-step work.** Per step run local gates and push; a step only CI can verify (workflow file, container tag) is the exception.
- **A saved test-run or CI preference binds every later run, plan and compaction:** re-read it before any CI dispatch, and fix a plan step that contradicts it. A one-off option choice ("try-and-verify rounds") or a "go" never extends to later waves.

## Deeper references
- `references/branches-and-merges.md`: merge shape per branch type, hotfix flow, back-port by merge, landed-branch checks, divergent bases, umbrella PRs, direct pushes of test/CI fixes.
- `references/worktrees-and-ci.md`: worktree setup and env files, `gh pr merge` and lint-staged quirks, CI triage (no runs, run rollups, workflow_dispatch), pre-flight, PR screenshots.
