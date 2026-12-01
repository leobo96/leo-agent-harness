#!/usr/bin/env bash
# PreToolUse on a tracker save_issue: a NEW issue (no id) is denied until its description has the TL;DR, the --- separator, the collapsible agent block and no local paths. Inert without a Tracker key.
. "$(dirname "$0")/../leo-lib.sh"
[ -n "$(leo_linear_key)" ] || exit 0
in=$(cat)
[ -n "$(jq -r '.tool_input.id // empty' <<<"$in")" ] && exit 0
d=$(jq -r '.tool_input.description // empty' <<<"$in")
[ -z "$d" ] && exit 0
p=()
grep -q 'TL;DR' <<<"$d" || p+=("missing the opening TL;DR")
grep -qE '^---$' <<<"$d" || p+=("missing the --- separator after the TL;DR")
grep -qE '^\+\+\+ .*(AGENTI|AGENTS)' <<<"$d" || p+=("missing the collapsible '+++ ... AGENTS' block (closed by '+++')")
grep -qE '<details|<summary' <<<"$d" && p+=("<details>/<summary> do not collapse in Linear")
grep -qE '\.claude/plans|/tmp/|/Users/|/private/' <<<"$d" && p+=("local path reference: inline the content")
if [ ${#p[@]} -gt 0 ]; then
  r="[leo] Issue not created. Load the leo-create-linear-issue skill and rewrite the description: $(IFS=';'; echo "${p[*]}")."
  jq -nc --arg r "$r" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}'
fi
exit 0
