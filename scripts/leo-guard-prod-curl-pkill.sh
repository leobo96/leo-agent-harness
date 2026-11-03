#!/usr/bin/env bash
# Asks before curl writes to prod hosts, and before pkill/killall by process name (other worktree sessions share dev ports).
cmd=$(jq -r '.tool_input.command // empty')
reason=""
if printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)curl( |$)' \
  && printf '%s' "$cmd" | grep -Eq '(api|app)\.plannix\.co' \
  && printf '%s' "$cmd" | grep -Eq -- '(-X|--request)[ =]*(POST|PUT|PATCH|DELETE)|(^| )(-d|--data[a-z-]*|-F|--form|-T)( |=)'; then
  reason="[leo] curl write to a prod Plannix host. Prod writes go through the internal-api migration flow; confirm this is intended."
elif printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)(pkill|killall)( |$)'; then
  reason="[leo] pkill/killall matches by name and can kill another worktree session's servers. Kill by PID or port instead."
fi
[ -z "$reason" ] && exit 0
jq -nc --arg r "$reason" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: $r}}'
exit 0
