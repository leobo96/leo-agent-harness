#!/usr/bin/env bash
# Asks before Write/Edit touches a lockfile; regenerate via the package manager instead.
file=$(jq -r '.tool_input.file_path // empty')
case "$(basename "$file")" in
  pnpm-lock.yaml|package-lock.json|yarn.lock)
    jq -nc '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "[leo] Lockfile edit: regenerate with the package manager instead of hand-editing."}}'
    ;;
esac
exit 0
