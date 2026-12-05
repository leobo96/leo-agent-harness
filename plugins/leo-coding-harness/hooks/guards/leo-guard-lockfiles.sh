#!/usr/bin/env bash
. "$(dirname "$0")/../leo-lib.sh"; leo_skip_vendored_dup "$0"
# Asks before Write/Edit touches a lockfile (regenerate via the package manager) or a tracked migration file.
file=$(jq -r '.tool_input.file_path // empty')
case "$(basename "$file")" in
  pnpm-lock.yaml|package-lock.json|yarn.lock)
    jq -nc '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "[leo] Lockfile edit: regenerate with the package manager instead of hand-editing."}}'
    ;;
esac
case "$file" in
  */migrations/*)
    if [ -f "$file" ] && git -C "$(dirname "$file")" ls-files --error-unmatch "$file" >/dev/null 2>&1; then
      jq -nc '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "[leo] Editing a tracked migration file: migrations are not modified unless explicitly asked."}}'
    fi
    ;;
esac
exit 0
