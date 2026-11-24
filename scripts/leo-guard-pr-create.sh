#!/usr/bin/env bash
# Blocks `gh pr create` without --draft and an allowed --base: the repo's base branch (CLAUDE.md, else origin/HEAD), a long-lived branch (staging, dev, develop, main, master; promotions), or leo/<branch> (stacked).
. "$(dirname "$0")/leo-lib.sh"
cmd=$(jq -r '.tool_input.command // empty')
printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)gh +pr +create( |$)' || exit 0
if ! printf '%s' "$cmd" | grep -Eq '(^| )(--draft|-d)( |$)'; then
  echo "[leo] Blocked: 'gh pr create' needs --draft (PRs default to draft)." >&2
  exit 2
fi
base=$(leo_base_branch)
allowed="staging|dev|develop|main|master|leo/[^ ]+"
[ -n "$base" ] && allowed="$allowed|$(printf '%s' "$base" | sed 's/[.[\*^$()+?{|]/\\&/g')"
if ! printf '%s' "$cmd" | grep -Eq "(--base|-B)[ =]($allowed)( |\$)"; then
  echo "[leo] Blocked: 'gh pr create' needs --base ${base:-<base branch>} (a long-lived branch only for a promotion or code that only exists there, leo/<branch> for a stacked PR)." >&2
  exit 2
fi
exit 0
