#!/usr/bin/env bash
# Blocks `gh pr create` without --draft and --base staging (promotion PRs: --base master + --draft).
cmd=$(jq -r '.tool_input.command // empty')
printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)gh +pr +create( |$)' || exit 0
if ! printf '%s' "$cmd" | grep -Eq '(^| )(--draft|-d)( |$)'; then
  echo "[leo] Blocked: 'gh pr create' needs --draft (PRs default to draft)." >&2
  exit 2
fi
if ! printf '%s' "$cmd" | grep -Eq '(--base|-B)[ =](staging|master|leo/[^ ]+)( |$)'; then
  echo "[leo] Blocked: 'gh pr create' needs --base staging (master for a promotion PR, leo/<branch> for a stacked PR)." >&2
  exit 2
fi
exit 0
