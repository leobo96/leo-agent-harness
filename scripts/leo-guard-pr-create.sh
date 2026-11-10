#!/usr/bin/env bash
# Blocks `gh pr create` without --draft and an allowed --base: staging (default), dev (code that only exists on dev), master (promotion), leo/<branch> (stacked).
cmd=$(jq -r '.tool_input.command // empty')
printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)gh +pr +create( |$)' || exit 0
if ! printf '%s' "$cmd" | grep -Eq '(^| )(--draft|-d)( |$)'; then
  echo "[leo] Blocked: 'gh pr create' needs --draft (PRs default to draft)." >&2
  exit 2
fi
if ! printf '%s' "$cmd" | grep -Eq '(--base|-B)[ =](staging|dev|master|leo/[^ ]+)( |$)'; then
  echo "[leo] Blocked: 'gh pr create' needs --base staging (dev for code that only exists on dev, master for a promotion PR, leo/<branch> for a stacked PR)." >&2
  exit 2
fi
exit 0
