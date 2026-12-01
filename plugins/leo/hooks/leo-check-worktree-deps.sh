#!/usr/bin/env bash
# SessionStart hook: nudge to install deps in a fresh worktree missing node_modules.
# Fresh worktrees don't inherit the primary tree's node_modules, which silently
# breaks pre-push-typecheck.sh partway through a push. Nudge only, never auto-run.
set -euo pipefail

dir="${CLAUDE_PROJECT_DIR:-$PWD}"

case "$dir" in
  */.claude/worktrees/*) ;;
  *) exit 0 ;;
esac

if [ ! -d "$dir/node_modules" ] || [ -z "$(ls -A "$dir/node_modules" 2>/dev/null)" ]; then
  jq -nc '{hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: "This worktree has no node_modules — run pnpm install before pushing, or the pre-push type-check hook will fail."}}'
fi
