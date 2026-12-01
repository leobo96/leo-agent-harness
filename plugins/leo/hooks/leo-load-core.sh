#!/usr/bin/env bash
. "$(dirname "$0")/leo-lib.sh"; leo_skip_vendored_dup "$0"
# SessionStart hook: injects rules/leo-core.md as always-loaded context.
CORE="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}/rules/leo-core.md"
[[ -f "$CORE" ]] || exit 0
jq -Rs '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:.}}' "$CORE"
