---
name: leo-git-and-release-workflow
description: Use when committing, branching, rebasing, force-pushing, opening or merging a PR, promoting staging to master, back-porting, waiting on or triaging CI, working with git worktrees, or running destructive or long-running git/shell commands.
---

# Git and release workflow

Branch names below (`staging`, `master`, `dev`) are Leo's defaults; a repo's own CLAUDE.md may override them.

## Branch and release flow
- **Check the PR base before opening it**, and verify with `gh pr view --json baseRefName` before a squash-merge.
- **Promotion PRs go `staging` to `master`.** Merge into `master` only when explicitly told to.
- **Wait for CI to finish before merging** unless told to skip. Draft PRs may skip the first CI tier; mark the PR ready when CI needs to run.
- **Back-port after every `staging` merge.** Once a PR lands in `staging`, back-port to `dev` in the same session. Never abandon the back-port.
- **Check every worktree before work that will end in a merge**: `git worktree list`, then `git -C <path> status --porcelain` each; report dirty trees.
- **A dirty primary tree does not block a back-port**: use a temp worktree (`git worktree add --detach <tmp> origin/dev`, merge `origin/staging`, `pnpm install`, `git push origin HEAD:dev`, remove it). Never touch, stash or commit dirty files.
- **After merge**: delete the remote and local branch, remove the worktree, kill any Storybook/dev servers started from it.
- **Name PRs with a topic.** Never a bare `PR #NNN` or `#NNN` in a reply; add one or two words saying what it is about, e.g. `#4590 (tutor from Helix)`, `#4615 (staging promotion)`.
- **Keep PR descriptions true without asking.** When a description no longer matches its code, rewrite it (`gh pr edit --body`) and say so in one line.

## Consent and pushing
- **Consent is for shared branches only** (`dev`, `staging`, `master`): merging a PR into one, or pushing to one directly. Feature branches never need it: create, push, open, mark ready, and merge a stacked PR into another feature branch without asking.
- **One consent = one merge into a shared branch, in the current turn.** On consent wait for green, then squash. Consent from an earlier ship invocation expires once other turns intervene: stop at "CI green, ready to merge" and ask. Never auto-merge from a background CI notification.
- **A promotion PR is the user's to merge.** Open it as a draft with a ships / risk / what-to-watch body and hand it over; never mark it ready or merge it, even after "safe enough". After the user reports the merge, verify the production deploy.
- **On a feature branch, "done" means pushed**, not committed; push follow-up commits without asking, new branches and PRs included.

## Rebase and force-push
- **Bring a feature branch current by rebasing, never by merging the base in.** Merge-brought files pollute the PR file list. Tag a recovery point first; verify with `git log --merges origin/<base>..HEAD` empty and an empty diff against the tag.
- **Rebase feature branches autonomously, including a PR that went CONFLICTING because its base moved.** Resolve toward the base, audit `git diff --name-only origin/<base> HEAD` for strays, run the full root check, then `--force-with-lease`. Never on shared branches. Stop on an unclear conflict or when the base implements the same behavior differently. In a rebase `ours` is the base.
- **`git fetch` immediately before any force-push**: the lease compares against your last fetch, so a stale one approves overwriting newer commits. If `merge-base --is-ancestor origin/<branch> HEAD` holds, plain `git push` suffices. Re-fetch after any multi-minute history operation.
- **After a rerere-assisted rebase**, diff the touched files and grep for duplicated blocks; rerere replays fingerprints, not correctness.

## Git safety
Worktree/cwd drift and blanket staging have caused real accidents (a 206-file mis-push, deleted untracked files).
- **Absolute paths everywhere.** Bash cwd silently reverts between calls; prefer `git -C /abs/path <cmd>`. Background commands run from the primary repo, so use `pnpm -C /abs/worktree`. Lead long/background commands with `pwd`, but verify the tree from the tool's own banner path (e.g. the pnpm workspace line), not `pwd`.
- **Never `git add -A` / `-u` for scoped work**; stage explicit paths. After committing, eyeball `git show --stat HEAD`; `git add a b c` stages NOTHING if one pathspec doesn't match (e.g. a `git mv`-renamed path).
- **Before destructive git** (`rm`, `branch -D`, `worktree remove`, push): verify `pwd` and `git worktree list`, confirm merge status (including squash-merges), and eyeball the `To ... <branch>` line after push.
- **No `git stash` for "does this fail clean?" checks**: pop can restore an unrelated stash and cleanup then deletes untracked files. Use a temp `git worktree add`. The same ban applies under lint-staged, whose stash cycles silently revert in-progress edits.
- **Never read an exit code through a pipe or trailing `echo`.** `$?` after `A | B` is B's; after `A; echo "EXIT=$?"` it is echo's, so a failing check reads green. Run the command bare and read the tool's own exit report, grep the log for the failure signature (`error TS`, `Failed:`, `ELIFECYCLE`), or `set -o pipefail`. `${PIPESTATUS[0]}` only on its own line.
- **A fresh worktree needs `pnpm install --offline --frozen-lockfile` (and `.turbo/config.json` copied from the primary repo) in the same command that creates it, before any commit or push:** the pre-commit and pre-push hooks run Biome and a root `pnpm check`, and a bare worktree fails them with TS2307 "Cannot find module". This covers back-port, vendor-sync and hotfix temp worktrees too; never answer with `--no-verify`.

## Polling and background jobs
- **Never poll with repeated no-op Bash calls.** Block on a single command: `gh run watch <id> --exit-status` for CI, a foreground run with a long timeout for tests.
- **Resolve CI runs by the pushed SHA**, never bare `gh run list` (stale runs): `gh run list --commit $(git rev-parse HEAD)`.
- **Use the CI wait.** Run the watch in the background and propose ONE concrete task meanwhile (next PR in the series, an open review comment, a dirty worktree, a ticket), one line with a time estimate. Start it only on a yes, never on the branch under CI.
- **Check CI once at the end of multi-step work.** Per step run local gates and push; a step only CI can verify (workflow file, container tag) is the exception.

## Deeper references
- `references/branches-and-merges.md`: merge shape per branch type, hotfix flow, back-port by merge, landed-branch checks, divergent bases, umbrella PRs, direct pushes of test/CI fixes.
- `references/worktrees-and-ci.md`: worktree setup and env files, `gh pr merge` and lint-staged quirks, CI triage (no runs, run rollups, workflow_dispatch), pre-flight, PR screenshots.
