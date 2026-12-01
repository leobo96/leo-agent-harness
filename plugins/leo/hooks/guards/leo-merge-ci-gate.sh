#!/bin/bash
# Blocks `gh pr merge` while the PR's CI checks are pending or failing.
# Bypass only when Leo says to skip CI: append `# skip-ci-gate` to the command.
cmd=$(jq -r '.tool_input.command // empty' 2>/dev/null)
case "$cmd" in
  *"gh pr merge"*) ;;
  *) exit 0 ;;
esac
case "$cmd" in
  *"skip-ci-gate"*|*"--auto"*) exit 0 ;;
esac

# The PR selector is the first non-flag token after "merge"; none means the current branch's PR.
# Flags that take a separate value consume it, so `--body x 123` still finds 123.
selector=""
skip=0
inquote=""
set -f
for tok in $(printf '%s\n' "$cmd" | sed -E 's/.*gh pr merge//; s/[;&|#].*//'); do
  if [ -n "$inquote" ]; then # inside a quoted value that contained spaces
    case "$tok" in *"$inquote") inquote="" ;; esac
    continue
  fi
  for q in '"' "'"; do # an odd number of quote chars means the value spans several tokens
    n=$(printf '%s' "$tok" | tr -cd "$q" | wc -c)
    [ $((n % 2)) -eq 1 ] && inquote="$q"
  done
  if [ $skip -eq 1 ]; then skip=0; continue; fi
  case "$tok" in
    --body|-b|--subject|-t|--match-head-commit|--body-file|-F|-R|--repo) skip=1 ;;
    -*) ;;
    *) selector="$tok"; break ;;
  esac
done
set +f
repo=$(printf '%s\n' "$cmd" | sed -nE 's/.*(-R|--repo)[ =]([^ ]+).*/\2/p')

out=$(gh pr checks $selector ${repo:+-R "$repo"} 2>&1)
code=$?
[ $code -eq 0 ] && exit 0
printf '%s' "$out" | grep -q "no checks reported" && exit 0

case $code in
  8) state="still PENDING" ;;
  1) printf '%s\n' "$out" | grep -qE '\bfail\b' || exit 0; state="FAILING" ;;
  *) exit 0 ;;
esac
summary=$(printf '%s\n' "$out" | grep -vE '\bpass\b|\bskipping\b' | head -8)
jq -nc --arg s "$state" --arg d "$summary" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:("[leo] CI checks are " + $s + " — wait for them (`gh pr checks <n> --watch`) before merging. Only if the developer explicitly said to skip CI, re-run with `# skip-ci-gate` appended.\n" + $d)}}'
exit 0
