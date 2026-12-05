#!/usr/bin/env bash
# Asks before gh pr create/edit when title/body/branch name 2+ distinct <TEAM>-NNNN Linear keys or "part of/parent" + a key (a parent key links the PR and cascades Linear status).
. "$(dirname "$0")/../leo-lib.sh"
lk=$(leo_linear_key); [ -n "$lk" ] || exit 0
cmd=$(jq -r '.tool_input.command // empty')
printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)gh +pr +(create|edit)( |$)' || exit 0
text="$cmd"
body_file=$(printf '%s' "$cmd" | grep -Eo -- '(--body-file|-F)[ =][^ ]+' | head -1 | sed -E 's/^(--body-file|-F)[ =]//')
[ -n "$body_file" ] && [ -f "$body_file" ] && text="$text $(cat "$body_file")"
branch=$(printf '%s' "$cmd" | grep -Eo -- '(--head|-H)[ =][^ ]+' | head -1 | sed -E 's/^(--head|-H)[ =]//')
[ -z "$branch" ] && branch=$(git branch --show-current 2>/dev/null)
text="$text $branch"
keys=$(printf '%s' "$text" | grep -Eio "$lk-[0-9]+" | tr 'a-z' 'A-Z' | sort -u | wc -l | tr -d ' ')
parent_phrase=$(printf '%s' "$text" | grep -Eic "(part of|parent|series|epic|umbrella of)[^.]{0,20}$lk-[0-9]+")
case "$cmd" in *"# allow-keys"*) exit 0 ;; esac
if [ "$keys" -ge 2 ] || [ "$parent_phrase" -ge 1 ]; then
  jq -nc '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "[leo] PR title, body or branch names a parent/series Linear key or several Linear keys. A bare key links the PR and can cascade status to all sub-issues. Rewrite: name only the issue this PR closes and refer to the parent by its URL in a code span. If several keys are intended, append `# allow-keys` to the command."}}'
fi
exit 0
