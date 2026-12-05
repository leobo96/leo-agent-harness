# Worktrees, gh quirks and CI triage

## Worktrees
- **Never edit in the shared primary checkout**; other sessions use it and uncommitted edits there get reverted or dragged into another branch. Beyond a one-shot edit, start in a worktree on its own branch. In the primary, commit early.
- **Edit at the source**: if a change is destined for another branch, create/enter that worktree first; patching across leaves a duplicate uncommitted edit.
- **Route reads and test runs to the worktree too**: prefix Read/Grep/Bash/vitest/tsc with the absolute worktree path. A bare relative path resolves against the primary and gave a false pass on the old file. Confirm both trees' branches up front.
- **A task that names a PR or branch**: first action `gh pr view <n> --json headRefName`; the primary may silently sit on an unrelated branch.
- **A worktree helper may base on the default branch**, not the base branch. Compare `git rev-parse HEAD` to the intended base right after; reset only if you have no commits.
- **At creation copy every gitignored env file** from the primary (`git -C <primary> status --ignored --short`, eyeball stateful files such as local DBs and credentials; a 0-byte DB is the tell) and run the install command (`Install command`; a fresh tree has no `node_modules`). An empty-host, invalid-URL, unresolved-variable or "server never booted" error shortly after setup is a missing file until proven otherwise.
- **Dependencies for a sub-PR worktree (red-first only).** Default: link, do not install: `ln -s <umbrella>/node_modules <worktree>/node_modules`, and the same for `<path>/node_modules` of each package the sub-PR touches. Workspace dependencies then resolve to the umbrella's source, so a sub-PR that changes a package other tests import uses the package manager's offline frozen install filtered to that package and its dependents instead (e.g. `pnpm install --offline --frozen-lockfile --filter <package>...`). Never commit the links (`node_modules` is ignored); they vanish with the worktree. Run only the single related test file with them.
- **Subagents never share a tree** (exceptions: read-only auditors, and coders on disjoint file sets briefed with the no-stash, no-checkout rule in `leo-agent-working-style` → `references/subagents.md`). A concurrent checkout plus `stash --include-untracked` once reverted dozens of files. Umbrella sub-PR coders each use their own detached worktree and clean it up after landing (the `branches-and-merges` reference, Umbrella PRs, owns the procedure). Forbid stash, checkout and restore in the umbrella worktree while coders land.
- **Setup order for the orchestrator's worktree:** detect isolation (`git rev-parse --git-dir` vs `--git-common-dir` differ in a linked worktree: reuse it; a submodule is a normal repo), create it (`EnterWorktree`, else `git worktree add`), copy env files, run the install command, then one narrow related check as the green baseline before the first task.
- **Finishing a worktree:** verify tests on the merged result first; capture the repo root before cleanup and run the removal as `git -C <repo root> worktree remove`; refuse removal while `git -C <path> status --porcelain` is non-empty or commits are unpushed.

## gh and hook quirks
- **On any `gh pr merge --delete-branch` error, check `gh pr view <n> --json state,mergedAt` before retrying**; the merge usually landed and only the local branch-delete or pull-rebase failed (base checked out in another worktree, or unstaged edits). Sync with `git fetch` and `git merge --ff-only origin/<base>` on a clean tree; if edits overlap incoming commits leave it unsynced and flag it. Never force, never discard unrelated edits.
- **lint-staged `index.lock` FAILED**: check `git log --oneline -1` and `git status` before retrying. Commit landed and tree clean: done. HEAD unchanged and no live git writer (`pgrep -fl git`): the lock cleared, re-run once.

## CI triage
- **No runs on a ready PR?** Check `gh pr view <n> --json mergeable,isDraft` first (a conflict blocks `pull_request` workflows), then draft state, path filters, disabled workflow. Resolve a lockfile conflict from the base's file (see monorepo-and-dependencies), never by hand.
- **A run's `conclusion` is a rollup.** Read `gh run view <id> --json jobs` and the run's `event` before saying a job did or did not run; a job gated on `workflow_dispatch` is skipped on a push run, and `--log-failed` hides successful siblings. Never cancel a run before checking its trigger event.
- **"Does not run on PRs" is not unreachable**: check the workflow for `workflow_dispatch`. `gh workflow run <file> --ref <branch>` runs the real build against any branch and bypasses draft and path gates; prefer it to `gh pr ready`, which changes PR state the user chose. The workflow file must exist on the default branch.

## Pre-flight before shipping (report only, fix nothing)
- Git status (staged/unstaged/untracked), current branch vs origin (ahead/behind), duplicate copies of type-heavy dependencies in the package store, dev/Storybook ports left by old worktrees, the `Typecheck command` on the base. Run independent checks in parallel with absolute paths; end with a short findings list and stop.

## PR screenshots
- Never commit binaries; the CLI cannot upload to the web UI's attachment host. Host in a secret gist (clone, add the image, push; `curl` the raw URL for 200 before embedding) or a dedicated review-assets branch, then `gh pr edit --body-file` with the raw URL. A gist clone under the project tree triggers the repo's hooks: clone to an absolute scratch path and pass `-c core.hooksPath=/dev/null`.
- Capture from the isolated story with a tight viewport, not full page.
- **For large visual refactors ship one draft PR per chunk,** each branched independently off the base, with per-file inline review comments carrying before and after images; no story means author a minimal one.
