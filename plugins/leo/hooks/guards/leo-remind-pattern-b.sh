#!/usr/bin/env bash
# PreToolUse on Edit/Write of a repo, serializer, aggregate or collection file: reminds the DDD Pattern B rules. Inert unless the repo has .claude/rules/backend-guidelines.md.
. "$(dirname "$0")/../leo-lib.sh"
root=$(leo_root); [ -f "$root/.claude/rules/backend-guidelines.md" ] || exit 0
f=$(jq -r '.tool_input.file_path // empty')
printf '%s' "$f" | grep -qE '/domains/.*\.(repo|serializer|collection|aggregate|dynamoRepo)\.ts$' || exit 0
jq -nc '{hookSpecificOutput:{hookEventName:"PreToolUse",additionalContext:"[leo] DDD Pattern B: the *.serializer.ts is the ONLY DAO<->domain converter (no fromDAO/toDAO/hydrate on repo, aggregate or entity, no serializer relaying to another). A mutator rebuilds an entity via an entity method, never the read-boundary fromDAOs/hydrate; core/domain must not import a repo-layer serializer. Sanitizer stays a static class in implementations/, off the IRepo interface. Aggregate state private; mutations void; reads via toSnapshot(). See .claude/rules/backend-guidelines.md, Pattern B."}}'
