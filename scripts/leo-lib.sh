#!/usr/bin/env bash
# Sourced by hook scripts. Repo values come from CLAUDE.md, then git, so the hooks carry no repo names.
# Default root: the git toplevel of the cwd (a worktree carries its own CLAUDE.md), else $CLAUDE_PROJECT_DIR.
leo_root() { git rev-parse --show-toplevel 2>/dev/null || printf '%s' "${CLAUDE_PROJECT_DIR:-$PWD}"; }
# leo_base_branch [root]: CLAUDE.md "PRs target `X`" / "base branch: `X`", else origin/HEAD, else main/master/develop.
# leo_linear_key [root]:  $LEO_LINEAR_KEY, else CLAUDE.md "team `X`", else empty (key checks are skipped).
leo_claude_md() { for f in "$1/CLAUDE.md" "$1/.claude/CLAUDE.md"; do [ -f "$f" ] && printf '%s\n' "$f"; done; }
leo_base_branch() {
  local root="${1:-$(leo_root)}" base="" f b
  for f in $(leo_claude_md "$root"); do
    base=$(grep -Eio '(PRs? targets?|base branch( is)?:?|resolved base( is)?:?)[^`]{0,12}`[A-Za-z0-9._/-]+`' "$f" | head -1 | grep -Eo '`[^`]+`' | tr -d '`')
    [ -n "$base" ] && break
  done
  [ -z "$base" ] && base=$(git -C "$root" symbolic-ref -q --short refs/remotes/origin/HEAD 2>/dev/null | sed 's|^origin/||')
  if [ -z "$base" ]; then
    for b in main master develop; do
      git -C "$root" rev-parse --verify -q "refs/remotes/origin/$b" >/dev/null 2>&1 && { base="$b"; break; }
    done
  fi
  printf '%s' "$base"
}
leo_linear_key() {
  local root="${1:-$(leo_root)}" key="${LEO_LINEAR_KEY:-}" f
  if [ -z "$key" ]; then
    for f in $(leo_claude_md "$root"); do
      key=$(grep -Eio 'team `[A-Z][A-Z0-9]*`' "$f" | head -1 | grep -Eo '`[^`]+`' | tr -d '`')
      [ -n "$key" ] && break
    done
  fi
  printf '%s' "$key"
}
