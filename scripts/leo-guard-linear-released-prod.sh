#!/usr/bin/env bash
# Blocks moving a Linear issue to Released Prod / Completed / Done (human-only); asks when the state is a bare ID, which can't be checked by name.
input=$(cat)
state=$(printf '%s' "$input" | jq -r '.tool_input.state // empty')
issue=$(printf '%s' "$input" | jq -r '.tool_input.id // empty')
if printf '%s' "$state" | grep -Eiq '^ *(released[ _-]*prod.*|completed|done) *$'; then
  echo "[leo] Blocked: moving a Linear issue to '$state' is human-only. Leave the status alone and don't propose it." >&2
  exit 2
fi
if printf '%s' "$state" | grep -Eiq '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'; then
  jq -nc '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "[leo] State given as an ID, so it cannot be checked against Released Prod / Completed (human-only). Confirm it is not one of those, or pass the state by name."}}'
fi
exit 0
