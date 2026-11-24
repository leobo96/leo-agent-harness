#!/usr/bin/env bash
# SessionStart hook: report worktrees with uncommitted changes.
# A dirty tree in an unrelated worktree has repeatedly blocked the integration-branch
# back-port mid-task; surfacing it up front turns a late failure into a known
# precondition. Nudge only, never auto-stash (a stash pop can restore unrelated changes).
set -uo pipefail

MAX_TREES=6   # cap the report; a long tail of dirty trees is a summary, not a listing
MAX_FILES=5   # per-tree file cap

root="${CLAUDE_PROJECT_DIR:-$PWD}"
git -C "$root" rev-parse --git-dir >/dev/null 2>&1 || exit 0

dirty_count=0
report=""

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
trees=()
while IFS= read -r tree; do
  [ -d "$tree" ] || continue
  trees+=("$tree")
  git -C "$tree" status --porcelain >"$tmp/${#trees[@]}" 2>/dev/null &
done < <(git -C "$root" worktree list --porcelain | awk '/^worktree /{print substr($0,10)}')
wait

i=0
for tree in "${trees[@]}"; do
  i=$((i + 1))
  status=$(<"$tmp/$i")
  [ -n "$status" ] || continue

  dirty_count=$((dirty_count + 1))
  [ "$dirty_count" -gt "$MAX_TREES" ] && continue

  branch=$(git -C "$tree" rev-parse --abbrev-ref HEAD 2>/dev/null)
  total=$(printf '%s\n' "$status" | wc -l | tr -d ' ')
  files=$(printf '%s\n' "$status" | head -"$MAX_FILES" | sed 's/^/    /')
  report="${report}
  ${tree} [${branch}] — ${total} file(s)
${files}"
  [ "$total" -gt "$MAX_FILES" ] && report="${report}
    … $((total - MAX_FILES)) more"
done

[ "$dirty_count" -eq 0 ] && exit 0

[ "$dirty_count" -gt "$MAX_TREES" ] && report="${report}
  … and $((dirty_count - MAX_TREES)) more dirty worktree(s)"

msg="${dirty_count} worktree(s) have uncommitted changes:${report}

Do not stash. If one of these blocks a back-port or merge, report the exact blocking files and stop."

jq -nc --arg m "$msg" '{hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $m}}'
exit 0
