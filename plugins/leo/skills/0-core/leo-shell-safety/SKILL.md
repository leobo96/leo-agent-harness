---
name: leo-shell-safety
description: Use when running destructive, long-running or background shell commands, builds, dev servers or browser sweeps, writing hook scripts, editing env or secret files, or bulk-rewriting files outside git.
---

# Shell safety

The one home of shell and environment hygiene; other skills link here instead of restating it.

## Commands
- **Run destructive commands (remove, destroy, delete-*) in the foreground**, never `&`, `nohup` or background mode: an interrupt only kills the foreground wrapper, a detached process keeps deleting. After any interrupted teardown verify live state at the provider.
- **Run builds in the foreground.** Backgrounded builds orphan compiler workers; after any kill check no worker survives (`ps aux`). Backgrounding is for CI watches, additive deploys and log tailing; tests and type checks run in the foreground.
- **Redirect to a log file instead of piping a command that may prompt** (`> run.log 2>&1`, then tail the file). `tail` hides the prompt, EOF takes the default, and exit 0 can mean "declined". Diagnose hangs by CPU delta, not elapsed time, and cross-check the provider side.
- **No `cd`** (it prompts when it leaves the working dirs): use absolute paths, `git -C` and the package manager's directory flag (for example `pnpm -C`). **No `pkill` or `killall`**: kill by PID or port (`kill $(lsof -ti :PORT)`).
- **Never read an exit code through a pipe or a trailing `echo`.** `$?` after `A | B` is B's and after `A; echo "EXIT=$?"` is echo's, so a failing check reads green. Run the command bare, grep the log for the failure signature (`error TS`, `Failed:`, `ELIFECYCLE`), or `set -o pipefail` (`${PIPESTATUS[0]}` only on its own line).

## Files
- **Back up non-git trees before a bulk rewrite** (`cp -R` to scratch): keep each regex to the exact target, no tidy-up passes, diff 3 files, then delete the backup.
- **Never overwrite an existing env or secret value.** Gitignored env files have no history: grep the key first, add a suffixed twin (`_TEST`, `_STAGING`) instead of replacing, back the file up to scratch before any in-place edit, and ask when the target is ambiguous.

## Environment
- **The shell is zsh:** quote globs (`'**/*.ts'`) and use arrays, since unquoted variables are not word-split. **macOS ships BSD sed:** `-i` needs `''`, no `\+` or `\n` in replacements; use the Edit tool for multi-line or regex-heavy changes.
- **Several worktree sessions run at once.** Confirm which Storybook or dev-server port belongs to THIS worktree before measuring anything. The Playwright MCP browser may be locked by another session: start an isolated instance.
- **Browser sweeps over many pages use little RAM:** one browser, sequential pages in chunks of 20-30, close after each chunk (about 8 GB at most); prefer grep on source over rendering.

## References
- `references/hooks-and-scripts.md`: plain-bash traps for hook scripts.
- `references/dev-servers-and-credentials.md`: verifying dev servers are really up, one server per stage, the credential rules and the error-monitoring token.
