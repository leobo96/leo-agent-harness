#!/usr/bin/env bash
. "$(dirname "$0")/../leo-lib.sh"; leo_skip_vendored_dup "$0"
# After a git push, surface the pushed commit's SHA and the CI lookup that avoids stale runs.
# The pushed SHA comes from git's own "old..new  src -> dst" output line, because the session cwd
# is often a different checkout than the one pushed (git -C <worktree> push, with the path in a shell variable).
input=$(cat)
printf '%s' "$input" | jq -r '.tool_input.command // empty' | grep -Eq '(^|[;&| ]) *git( +-C +[^ ]+)? +push( |$)' || exit 0
cwd=$(printf '%s' "$input" | jq -r '.cwd // empty')
[ -n "$cwd" ] || exit 0

output=$(printf '%s' "$input" | jq -r '[.tool_response.stdout?, .tool_response.stderr?, (.tool_response | strings)] | map(select(. != null)) | join("\n")' 2>/dev/null)
update=$(printf '%s\n' "$output" | grep -E '^ +[0-9a-f]{7,}(\.\.|\.\.\.)[0-9a-f]{7,} +.* -> ' | tail -1)
[ -n "$update" ] || exit 0

short=$(printf '%s' "$update" | sed -E 's/^ +[0-9a-f]+\.{2,3}([0-9a-f]+) .*/\1/')
branch=$(printf '%s' "$update" | sed -E 's/.* -> +//')
# Worktrees share one object store, so the pushed commit resolves from any checkout of the repo.
sha=$(git -C "$cwd" rev-parse --verify --quiet "${short}^{commit}" 2>/dev/null) || sha="$short"
jq -nc --arg s "$sha" --arg b "$branch" '{hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: ("[leo] Pushed " + $b + " = " + $s + ". CI: gh run list --commit " + $s + " (never bare gh run list).")}}'
