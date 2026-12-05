#!/usr/bin/env bash
# SessionStart hook: warns when this repo's generated leo-orchestrator is older than the repo orchestrator. No model call.
ROOT=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
GEN="$ROOT/.claude/agents/personal-leo-orchestrator.md"
[ -f "$GEN" ] || exit 0
SRC=$(python3 -I "${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}/skills/leo-orchestrator-sync/scripts/resolve-repo-orchestrator.py" 2>/dev/null | sed -n 1p)
[ -n "$SRC" ] && [ -f "$SRC" ] || exit 0
CUR=$(python3 -I -c "import hashlib,sys;print(hashlib.sha1(open(sys.argv[1]).read().encode()).hexdigest()[:7])" "$SRC")
REC=$(grep -m1 GENERATED "$GEN" | sed -n 's/.*from repo sha \([0-9a-f]\{7\}\) and.*/\1/p')
[ "$CUR" = "$REC" ] && exit 0
printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"leo-orchestrator is stale: run the leo-orchestrator-sync skill"}}'
