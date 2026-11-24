#!/usr/bin/env bash
# SessionStart: warn when the repo's base branch is behind its remote (already-fetched refs, no network).
# Base branch: CLAUDE.md "PRs target `<branch>`" (or "base branch: `<branch>`"), else origin/HEAD, else main/master/develop.
# A stale local base misleads diffs and branch bases.
set -uo pipefail
root="${CLAUDE_PROJECT_DIR:-$PWD}"
git -C "$root" rev-parse --git-dir >/dev/null 2>&1 || exit 0

base=""
for f in "$root/CLAUDE.md" "$root/.claude/CLAUDE.md"; do
  [ -f "$f" ] || continue
  base=$(grep -Eio '(PRs? targets?|base branch( is)?:?|resolved base( is)?:?)[^`]{0,12}`[A-Za-z0-9._/-]+`' "$f" | head -1 | grep -Eo '`[^`]+`' | tr -d '`')
  [ -n "$base" ] && break
done
[ -z "$base" ] && base=$(git -C "$root" symbolic-ref -q --short refs/remotes/origin/HEAD 2>/dev/null | sed 's|^origin/||')
if [ -z "$base" ]; then
  for b in main master develop; do
    git -C "$root" rev-parse --verify -q "refs/remotes/origin/$b" >/dev/null 2>&1 && { base="$b"; break; }
  done
fi
[ -n "$base" ] || exit 0

git -C "$root" rev-parse --verify -q "refs/heads/$base" >/dev/null 2>&1 || exit 0
git -C "$root" rev-parse --verify -q "refs/remotes/origin/$base" >/dev/null 2>&1 || exit 0
behind=$(git -C "$root" rev-list --count "$base..origin/$base" 2>/dev/null)
[ "${behind:-0}" -gt 0 ] || exit 0
jq -nc --arg m "Local $base is ${behind} commit(s) behind origin/$base (as of the last fetch). Branch from and diff against origin/$base, never the local branch." '{hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $m}}'
exit 0
