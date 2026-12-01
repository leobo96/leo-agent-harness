# Hook scripts

- **Hooks and `.claude/scripts/*.sh` run under plain non-interactive bash**, not the interactive shell. `grep -P` / `-oP` silently matches nothing under BSD grep (the interactive shell may alias grep to a PCRE-capable tool), turning a check into a dead no-op with no error. Use POSIX `grep -E` / `-oE` with POSIX classes (`[0-9]`, `[A-Za-z_]`); never `\d`, `\w`, `\s`, `\b` or lookahead.
- **Call the repo-pinned tool** (the `Lint command`, e.g. `pnpm exec biome`), not a global binary that may reject the repo's config, and `cd "$CLAUDE_PROJECT_DIR"` first.
- **Reference scripts as `"$CLAUDE_PROJECT_DIR/.claude/scripts/x.sh"`**, never a relative `bash .claude/scripts/x.sh`: the hook cwd is not guaranteed to be the repo root, so a relative path fails on every invocation.
- **Test a hook by piping JSON through `command bash script.sh`**, not from the interactive prompt.
