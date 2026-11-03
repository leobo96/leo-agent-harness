#!/usr/bin/env bash
# SessionStart hook: injects rules/core.md as always-loaded context.
CORE="${CLAUDE_PLUGIN_ROOT}/rules/core.md"
[[ -f "$CORE" ]] || exit 0
jq -Rs '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:.}}' "$CORE"
