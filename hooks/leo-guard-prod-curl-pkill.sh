#!/usr/bin/env bash
# Asks before curl writes to prod hosts (regex in $LEO_PROD_HOST_PATTERN; unset = skip); denies (no prompt) pkill/killall by process name, since other worktree sessions share dev ports.
cmd=$(jq -r '.tool_input.command // empty')
reason=""
decision="ask"
if printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)curl( |$)' \
  && [ -n "${LEO_PROD_HOST_PATTERN:-}" ] && printf '%s' "$cmd" | grep -Eq "$LEO_PROD_HOST_PATTERN" \
  && printf '%s' "$cmd" | grep -Eq -- '(-X|--request)[ =]*(POST|PUT|PATCH|DELETE)|(^| )(-d|--data[a-z-]*|-F|--form|-T)( |=)'; then
  reason="[leo] curl write to a prod host. Prod writes go through the internal-api migration flow; confirm this is intended."
elif printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)(pkill|killall)( |$)'; then
  decision="deny"
  reason="[leo] pkill/killall matches by name and can kill another worktree session's servers. Kill by PID or port instead (lsof -ti :<port> gives the PID)."
fi
[ -z "$reason" ] && exit 0
jq -nc --arg r "$reason" --arg d "$decision" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: $d, permissionDecisionReason: $r}}'
exit 0
