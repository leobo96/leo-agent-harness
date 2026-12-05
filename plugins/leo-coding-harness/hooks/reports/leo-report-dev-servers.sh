#!/usr/bin/env bash
. "$(dirname "$0")/../leo-lib.sh"; leo_skip_vendored_dup "$0"
# Report-only: lists dev-server ports still listening. Never kills (other worktree sessions share these ports).
ports='3000|3001|4000|6006|6007|6008'
rows=$(lsof -nP -iTCP -sTCP:LISTEN 2>/dev/null | awk -v re=":($ports)$" 'NR>1 && $9 ~ re {print $1" pid "$2" "$9}' | sort -u)
[ -z "$rows" ] && exit 0
jq -nc --arg r "$rows" '{systemMessage: ("[leo] Dev ports still listening (kill yours if started this session):\n" + $r)}'
exit 0
