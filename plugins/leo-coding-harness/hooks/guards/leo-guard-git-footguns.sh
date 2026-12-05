#!/usr/bin/env bash
. "$(dirname "$0")/../leo-lib.sh"; leo_skip_vendored_dup "$0"
# Blocks blanket staging and git stash (206-file mis-push, lost untracked files).
cmd=$(jq -r '.tool_input.command // empty')
git_re='git( +-C +[^ ]+)?'
if printf '%s' "$cmd" | grep -Eq "${git_re} +add( +[^;&|]*)? +(-A|--all|-u|--update|\.)( |$|;|&|\|)"; then
  echo "[leo] Blocked: blanket 'git add' (-A / -u / .). Stage explicit paths only." >&2
  exit 2
fi
if printf '%s' "$cmd" | grep -Eq "${git_re} +stash( +(push|pop|apply|drop|clear|save|-u|--include-untracked)|( |$|;|&|\|))" \
  && ! printf '%s' "$cmd" | grep -Eq "${git_re} +stash +(list|show)"; then
  echo "[leo] Blocked: 'git stash'. Use a temp 'git worktree add' instead." >&2
  exit 2
fi
exit 0
