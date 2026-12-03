#!/usr/bin/env bash
# PreToolUse on tracker issue writes: blocks moving an issue to a human-only status (Orchestrator keys `Tracker`, `Human-only statuses`); asks when the state is a bare ID, which can't be checked by name.
# Inert when the repo names no tracker, no human-only statuses, or the tool belongs to another tracker.
. "$(dirname "$0")/../leo-lib.sh"
tool=$(leo_tracker_tool); [ -n "$tool" ] || exit 0
statuses=$(leo_repo_list "Human-only statuses")
[ -n "$statuses" ] || statuses=$(leo_repo_value "Human-only statuses" | tr ',' '\n')
[ -n "$statuses" ] || exit 0
# A user's own allow list (one status per line, whole-line match, any case) lifts statuses the repo marks human-only for them.
allow="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/leo-allowed-statuses"
if [ -f "$allow" ]; then
  statuses=$(printf '%s\n' "$statuses" | grep -Fxvi -f "$allow" || true)
  [ -n "$statuses" ] || exit 0
fi
input=$(cat)
name=$(printf '%s' "$input" | jq -r '.tool_name // empty' | tr '[:upper:]' '[:lower:]')
if [ -n "$name" ]; then case "$name" in *"$tool"*) ;; *) exit 0 ;; esac; fi
raw=$(printf '%s' "$input" | jq -r '.tool_input.state // .tool_input.status // empty' | sed -E 's/^ +| +$//g' | tr '[:upper:]' '[:lower:]')
[ -n "$raw" ] || exit 0
state=$(printf '%s' "$raw" | sed -E 's/[ _-]+/ /g')
while IFS= read -r entry; do
  while IFS= read -r alt; do
    alt=$(printf '%s' "$alt" | sed -E 's/^ +| +$//g; s/[ _-]+/ /g' | tr '[:upper:]' '[:lower:]')
    if [ -n "$alt" ] && { [ "$state" = "$alt" ] || [ "${state#"$alt"}" != "$state" ]; }; then
      echo "[leo] Blocked: moving an issue to '$state' is human-only. Leave the status alone and don't propose it." >&2
      exit 2
    fi
  done < <(printf '%s\n' "$entry" | sed 's| / |\n|g')
done <<< "$statuses"
if printf '%s' "$raw" | grep -Eiq '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'; then
  jq -nc --arg s "$(printf '%s' "$statuses" | tr '\n' ',')" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: ("[leo] State given as an ID, so it cannot be checked against the human-only statuses (" + $s + "). Confirm it is not one of those, or pass the state by name.")}}'
fi
exit 0
