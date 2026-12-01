#!/usr/bin/env bash
. "$(dirname "$0")/../leo-lib.sh"; leo_skip_vendored_dup "$0"
# Worktrees hold huge node_modules; a foreground recursive delete times out. Require the background form.
cmd=$(jq -r '.tool_input.command // empty')
unquoted=$(printf '%s' "$cmd" | sed -E "s/'[^']*'//g; s/\"[^\"]*\"//g")
rm_re='(^|[;&|(])[[:space:]]*(sudo +)?rm +-[a-zA-Z]*[rR]'
if printf '%s' "$unquoted" | grep -Eq "$rm_re" && printf '%s' "$cmd" | grep -q 'worktrees'; then
  if ! printf '%s' "$cmd" | grep -Eq '&[[:space:]]*$'; then
    echo "[leo] Blocked: foreground recursive delete on a worktree path. Run it in the background (>/dev/null 2>&1 &) and verify with test -d." >&2
    exit 2
  fi
fi
exit 0
