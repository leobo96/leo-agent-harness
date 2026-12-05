#!/bin/bash
# Warns (never blocks) when a merge/branch-delete runs from a dirty tree or from
# inside a worktree. Advisory only: git ownership stays with the developer.
cmd=$(jq -r '.tool_input.command // empty' 2>/dev/null)
# `git -C <repo> worktree remove` is the form the command files prescribe, so the
# words are not adjacent — match "worktree remove" without the leading "git".
case "$cmd" in
  *"gh pr merge"*|*"worktree remove"*|*"branch -D"*|*"--delete-branch"*) ;;
  *) exit 0 ;;
esac

warnings=""
git diff --quiet 2>/dev/null || warnings="${warnings}dirty working tree; "
common=$(git rev-parse --git-common-dir 2>/dev/null)
gitdir=$(git rev-parse --git-dir 2>/dev/null)
[ -n "$common" ] && [ "$common" != "$gitdir" ] && warnings="${warnings}running INSIDE a worktree (cd to the primary repo before merge/cleanup); "

# A PR labelled HOLD names a deploy gate that must be met first. Advisory only: the label
# often stays on after the gate clears, so a warning, never a block.
case "$cmd" in
  *"gh pr merge"*)
    selector=""
    skip=0
    inquote=""
    set -f
    for tok in $(printf '%s\n' "$cmd" | sed -E 's/.*gh pr merge//; s/[;&|#].*//'); do
      if [ -n "$inquote" ]; then
        case "$tok" in *"$inquote") inquote="" ;; esac
        continue
      fi
      for q in '"' "'"; do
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
    if gh pr view $selector --json labels --jq '.labels[].name' 2>/dev/null | grep -qx HOLD; then
      warnings="${warnings}PR ${selector:-for this branch} is labelled HOLD: confirm its deploy gate is met, then remove the label; "
    fi
    info=$(gh pr view $selector --json number,baseRefName,title,headRefName,files 2>/dev/null)
    if printf '%s' "$info" | jq -e .number >/dev/null 2>&1; then
      lk=$(. "$(dirname "$0")/../leo-lib.sh"; leo_linear_key)
      key=$(printf '%s' "$info" | jq -r '[.title,.headRefName]|join(" ")' | grep -Eio "${lk:-NOKEY}-[0-9]+" | head -1)
      [ -n "$lk" ] && [ -z "$key" ] && warnings="${warnings}no ${lk} key in the PR title or branch (ask the user which tracker issue or project it belongs to); "
      num=$(printf '%s' "$info" | jq -r .number)
      base=$(printf '%s' "$info" | jq -r .baseRefName)
      mine=$(printf '%s' "$info" | jq -r '.files[].path' | sort -u)
      others=$(gh pr list --base "$base" --state open --limit 30 --json number,files 2>/dev/null \
        | jq -r --argjson n "$num" '.[] | select(.number != $n) | .number as $o | .files[].path | "\(.)\t#\($o)"')
      if [ -n "$mine" ] && [ -n "$others" ]; then
        hits=$(printf '%s\n' "$others" | awk -F'\t' 'NR==FNR{m[$0]=1;next} ($1 in m){print $2}' <(printf '%s\n' "$mine") - | sort -u | head -5 | tr '\n' ' ')
        [ -n "$hits" ] && warnings="${warnings}open PR(s) into ${base} touch the same files: ${hits}(expect a conflict or duplicate work); "
      fi
    fi
    ;;
esac

# A dev server started inside a worktree outlives the directory: it keeps its port
# (6006-6008, 3000) bound to a path that no longer exists, so the Storybook MCP
# servers connect and 500 every session until it is killed by hand.
case "$cmd" in
  *"worktree remove"*)
    # First non-flag token AFTER "remove" — `git -C <repo> worktree remove <path>`
    # puts another path earlier, so taking the last path-like token picks the repo.
    wt=$(printf '%s\n' "$cmd" \
      | tr ' ' '\n' \
      | awk 'seen && $0 !~ /^-/ && $0 != "" {print; exit} /^remove$/ {seen=1}')
    if [ -n "$wt" ]; then
      wt="${wt%/}"
      procs=$(pgrep -fl "${wt}/" 2>/dev/null | grep -vE 'pgrep|/bin/bash .*check-merge-preconditions')
      if [ -n "$procs" ]; then
        n=$(printf '%s\n' "$procs" | grep -c .)
        pids=$(printf '%s\n' "$procs" | awk '{print $1}' | tr '\n' ' ')
        warnings="${warnings}${n} process(es) still running inside this worktree (PIDs: ${pids})— kill them BEFORE removing it, or they orphan and hold their ports; "
      fi
    fi
    ;;
esac

[ -z "$warnings" ] && exit 0
jq -nc --arg w "$warnings" '{hookSpecificOutput:{hookEventName:"PreToolUse",additionalContext:("Merge/cleanup preconditions: " + $w + "Verify before proceeding: run merges and worktree cleanup from the primary repo, and never stash or commit files that are not yours.")}}'
exit 0
