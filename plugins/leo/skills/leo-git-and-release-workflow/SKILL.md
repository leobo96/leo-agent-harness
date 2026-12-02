---
name: leo-git-and-release-workflow
description: Use when committing, branching, rebasing, force-pushing, opening or merging a PR, working with git worktrees, or running destructive git commands (promotion, back-port and CI triage have their own skills).
---

# Git and release workflow

## Fallback flow (by roles)
This flow applies unless the repo's CLAUDE.md specifies its own flow, or the user has a personal preference for the base (saved memory or personal CLAUDE.md), which wins. It is described by three roles, named by the `## Orchestrator` section of the repo's CLAUDE.md (`- **Key:** value` lines):
- **Base branch:** where feature PRs land (the PR target).
- **Integration branch (optional):** a long-lived branch that must receive every base-branch merge.
- **Release branch (optional):** where production ships from.

The concepts and keys the git-flow skills read (`leo-promote`, `leo-backport-base`, `leo-hotfix`, `leo-ship`, `leo-preflight`) are defined in `leo-vocabulary`.

If `Base branch` has no value, ask the user once via AskUserQuestion and suggest saving the answer under that key. Flows that need an Integration or Release branch (promotion PRs, back-port) apply only when the Orchestrator section sets it, and are skipped otherwise.

## Branch and release flow
Read `references/branches-and-merges.md` before working on this topic.

## Consent and pushing
- **Consent is for shared branches only** (the base branch and, when set, the integration and release branches): merging a PR into one, or pushing to one directly. Exceptions: the CI-fix fast-forward and the back-port after a base-branch merge (both in `references/branches-and-merges.md`) and a consent-free repo (below). Merging a PR into a shared branch, and a promotion, always need a yes. Feature branches never need it: create, push, open, mark ready, and merge a stacked PR into another feature branch without asking.
- **One consent = one merge into a shared branch, in the current turn.** On consent wait for green, then squash. Consent from an earlier ship invocation expires once other turns intervene: stop at "CI green, ready to merge" and ask. Never auto-merge from a background CI notification.
- **A promotion PR (only when a Release branch is set) is the user's to merge.** Open it as a draft with a ships / risk / what-to-watch body and hand it over; never mark it ready or merge it, even after "safe enough". After the user reports the merge, verify the production deploy.
- **On a feature branch, "done" means pushed**, not committed; push follow-up commits without asking, new branches and PRs included.
- **A repo the user's personal CLAUDE.md marks as consent-free (the plugin repo itself) needs no consent**: when a session changes it, commit only your own edits (stage by explicit path or hunk, leave others' uncommitted changes) and push `main` straight away, never ask first.

## Rebase and force-push
Read `references/rebase-and-force-push.md` before rebasing, force-pushing or resolving a conflicting PR. The rule that matters most: force-push only with `--force-with-lease`, only on your own feature branch, never on a shared or stacked branch.

## Git safety
Worktree/cwd drift and blanket `git add` have caused real accidents (a 206-file mis-push, deleted untracked files).
- **Absolute paths everywhere.** Bash cwd silently reverts between calls; prefer `git -C /abs/path <cmd>`. Background commands run from the primary repo, so use the package manager's directory flag with the absolute path (e.g. `pnpm -C /abs/worktree`). Lead long/background commands with `pwd`, but verify the tree from the tool's own banner path (e.g. the pnpm workspace line), not `pwd`.
- **Never `git add -A` / `-u` for scoped work**; stage explicit paths. After committing, eyeball `git show --stat HEAD`; `git add a b c` stages NOTHING if one pathspec doesn't match (e.g. a `git mv`-renamed path).
- **Force-push only as `--force-with-lease`** (scripted: `=<branch>:<expected-sha>`), never bare `--force`.
- **Before destructive git** (`rm`, `branch -D`, `worktree remove`, push): verify `pwd` and `git worktree list`, confirm merge status (including squash-merges), and eyeball the `To ... <branch>` line after push.
- **No `git stash` for "does this fail clean?" checks**: pop can restore an unrelated stash and cleanup then deletes untracked files. Use a temp `git worktree add`. The same ban applies under lint-staged, whose stash cycles silently revert in-progress edits.
- **A fresh worktree needs the repo's offline frozen install (the `Install command`, plus any untracked local config the repo's hooks need, copied from the primary repo) in the same command that creates it, before any commit or push:** the repo's pre-commit and pre-push hooks (when `Typecheck policy` is `pre-push hook`) run the lint and the root `Typecheck command`, and a bare worktree fails them with TS2307 "Cannot find module". This covers back-port, vendor-sync and hotfix temp worktrees too; never answer with `--no-verify`. The same-command rule covers every worktree you create, including a coder's feature worktree and a one-line rule edit: install before applying a patch or committing, and on a hook failure install and retry instead of bypassing (the one exception: an umbrella sub-PR coder's detached worktree, and the detached worktrees of the umbrella sub-PR rebase, commit and push with hooks off, `references/branches-and-merges.md`, `leo-ship` step 6b).

## Polling and background jobs
Read `references/polling-and-ci-waits.md` before waiting on CI or a background job. The rule that matters most: block on one command (`gh run watch <id> --exit-status`), never poll.

## Deeper references
- `references/branches-and-merges.md`: merge shape per branch type, hotfix flow, back-port by merge, landed-branch checks, divergent bases, umbrella PRs, direct pushes of test/CI fixes.
- `references/rebase-and-force-push.md`: rebase autonomy, lease pushes, rerere, Dependabot, rule changes.
- `references/polling-and-ci-waits.md`: one watch, runs by SHA, using the CI wait.
- `references/worktrees-and-ci.md`: worktree setup and env files, `gh pr merge` and lint-staged quirks, CI triage (no runs, run rollups, workflow_dispatch), pre-flight, PR screenshots.
