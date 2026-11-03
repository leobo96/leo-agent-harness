#!/usr/bin/env bash
# After a git push, surface HEAD's SHA and the CI lookup that avoids stale runs.
input=$(cat)
printf '%s' "$input" | jq -r '.tool_input.command // empty' | grep -Eq '(^|[;&| ]) *git( +-C +[^ ]+)? +push( |$)' || exit 0
dir=$(printf '%s' "$input" | jq -r '.cwd // empty')
[ -n "$dir" ] || exit 0
sha=$(git -C "$dir" rev-parse HEAD 2>/dev/null) || exit 0
branch=$(git -C "$dir" rev-parse --abbrev-ref HEAD 2>/dev/null)
jq -nc --arg s "$sha" --arg b "$branch" '{hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: ("[leo] Pushed HEAD " + $b + " = " + $s + ". CI: gh run list --commit " + $s + " (never bare gh run list).")}}'
