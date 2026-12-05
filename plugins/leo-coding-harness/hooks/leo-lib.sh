#!/usr/bin/env bash
# Sourced by hook scripts. Repo values come from the CLAUDE.md "## Orchestrator" section (`- **Key:** value` lines), then git, so the hooks carry no repo names.
# Keys: Base branch, Integration branch, Release branch, Tracker, Tracker key, Human-only statuses, Error monitoring, Analytics,
#       Support inbox, Deploy host, Environments, Package manager, Typecheck command, Related-test command, Lint command,
#       Dead-code command, Issue language, Copy language. An unset key means "that category is not used here": scripts stay inert.
leo_claude_md() { for f in "$1/CLAUDE.md" "$1/.claude/CLAUDE.md"; do [ -f "$f" ] && printf '%s\n' "$f"; done; }
# Default root: the git toplevel of the cwd (a worktree carries its own CLAUDE.md), else $CLAUDE_PROJECT_DIR.
leo_root() { git rev-parse --show-toplevel 2>/dev/null || printf '%s' "${CLAUDE_PROJECT_DIR:-$PWD}"; }
# leo_repo_value "<Key>" [root]: value of the `- **Key:** value` line in the "## Orchestrator" section (a trailing "(note)" on the key is ignored).
leo_repo_value() {
  local key root f v
  key=$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]'); root="${2:-$(leo_root)}"
  for f in $(leo_claude_md "$root"); do
    v=$(awk -v k="$key" '
      /^## /{ s = ($0 ~ /^## Orchestrator/); next }
      s && /^[-*] \*\*/ {
        line=$0; sub(/^[-*] \*\*/, "", line); i=index(line, ":**"); if (!i) next
        name=tolower(substr(line, 1, i-1)); sub(/ *\(.*\)$/, "", name)
        if (name == k) { val=substr(line, i+3); sub(/^ +/, "", val); print val; exit }
      }' "$f")
    [ -n "$v" ] && { printf '%s' "$v"; return 0; }
  done
  return 1
}
# leo_repo_token "<Key>" [root]: first `backticked` token of the value, else its first word.
leo_repo_token() {
  local v t
  v=$(leo_repo_value "$@") || return 1
  t=$(printf '%s' "$v" | grep -Eo '`[^`]+`' | head -1 | tr -d '`')
  [ -z "$t" ] && t=$(printf '%s' "$v" | awk '{print $1}' | tr -d ',;.')
  printf '%s' "$t"
}
# leo_repo_command "<Key>" [root]: a command value: the first `backticked` token, else the whole value (commands have spaces).
leo_repo_command() {
  local v t
  v=$(leo_repo_value "$@") || return 1
  t=$(printf '%s' "$v" | grep -Eo '`[^`]+`' | head -1 | tr -d '`')
  [ -z "$t" ] && t=$(printf '%s' "$v" | sed -E 's/[.;]+ *$//')
  printf '%s' "$t"
}
# leo_repo_list "<Key>" [root]: every `backticked` token of the value, one per line.
leo_repo_list() { local v; v=$(leo_repo_value "$@") || return 1; printf '%s' "$v" | grep -Eo '`[^`]+`' | tr -d '`'; }
leo_base_branch() {
  local root="${1:-$(leo_root)}" base="" f b
  base=$(leo_repo_token "Base branch" "$root")
  if [ -z "$base" ]; then
    for f in $(leo_claude_md "$root"); do
      base=$(grep -Eio '(PRs? targets?|base branch( is)?:?|resolved base( is)?:?)[^`]{0,12}`[A-Za-z0-9._/-]+`' "$f" | head -1 | grep -Eo '`[^`]+`' | tr -d '`')
      [ -n "$base" ] && break
    done
  fi
  [ -z "$base" ] && base=$(git -C "$root" symbolic-ref -q --short refs/remotes/origin/HEAD 2>/dev/null | sed 's|^origin/||')
  if [ -z "$base" ]; then
    for b in main master develop; do
      git -C "$root" rev-parse --verify -q "refs/remotes/origin/$b" >/dev/null 2>&1 && { base="$b"; break; }
    done
  fi
  printf '%s' "$base"
}
leo_integration_branch() { leo_repo_token "Integration branch" "$@"; }
leo_release_branch() { leo_repo_token "Release branch" "$@"; }
# leo_protected_branches [root]: regex alternation of long-lived branches: the repo's roles plus main/master; static fallback when no role is set.
leo_protected_branches() {
  local root="${1:-$(leo_root)}" set b out=""
  for b in "$(leo_repo_token "Base branch" "$root")" "$(leo_integration_branch "$root")" "$(leo_release_branch "$root")"; do
    [ -n "$b" ] && set=1 && out="$out|$b"
  done
  [ -z "${set:-}" ] && out="|staging|dev|develop"
  printf '%s' "main|master$out" | sed 's/[.[\*^$()+?{]/\\&/g'
}
# leo_tracker_tool: lower-case first word of the Tracker value (linear, jira, github...). Empty = no tracker, tracker hooks stay inert.
leo_tracker_tool() { leo_repo_value "Tracker" "$@" | awk '{print tolower($1)}' | tr -d ',;.`'; }
# leo_tracker_key: issue-key prefix: Tracker key, else $LEO_LINEAR_KEY, else a legacy "team `X`" in CLAUDE.md.
leo_tracker_key() {
  local root="${1:-$(leo_root)}" key f
  key=$(leo_repo_token "Tracker key" "$root"); [ -z "$key" ] && key="${LEO_LINEAR_KEY:-}"
  if [ -z "$key" ]; then
    for f in $(leo_claude_md "$root"); do
      key=$(grep -Eio 'team `[A-Z][A-Z0-9]*`' "$f" | head -1 | grep -Eo '`[^`]+`' | tr -d '`')
      [ -n "$key" ] && break
    done
  fi
  printf '%s' "$key"
}
leo_linear_key() { leo_tracker_key "$@"; }
# leo_pkg_manager [root]: Package manager key, else from the lockfile.
leo_pkg_manager() {
  local root="${1:-$(leo_root)}" pm
  pm=$(leo_repo_token "Package manager" "$root")
  if [ -z "$pm" ]; then
    if [ -f "$root/pnpm-lock.yaml" ]; then pm=pnpm
    elif [ -f "$root/yarn.lock" ]; then pm=yarn
    elif [ -f "$root/bun.lockb" ] || [ -f "$root/bun.lock" ]; then pm=bun
    elif [ -f "$root/package-lock.json" ]; then pm=npm; fi
  fi
  printf '%s' "$pm"
}
# leo_typecheck_cmd [root]: Typecheck command key, else "<pm> run check" when package.json defines a root `check` script, else empty.
leo_typecheck_cmd() {
  local root="${1:-$(leo_root)}" c pm
  c=$(leo_repo_command "Typecheck command" "$root"); [ -n "$c" ] && { printf '%s' "$c"; return 0; }
  jq -e '.scripts.check' "$root/package.json" >/dev/null 2>&1 || return 0
  pm=$(leo_pkg_manager "$root"); printf '%s run check' "${pm:-pnpm}"
}
# leo_skip_vendored_dup "$0": a repo that vendors the plugin wires the same hooks as the enabled plugin, so each would fire twice.
# The vendored copy (path contains /.agents/plugins/leo-coding-harness/) steps aside when the user has the plugin enabled; the plugin's own copy runs.
leo_skip_vendored_dup() {
  case "$1" in */.agents/plugins/leo-coding-harness/*) ;; *) return 0 ;; esac
  jq -e '[.enabledPlugins // {} | to_entries[] | select(.key | startswith("leo-coding-harness@")) | .value] | any' "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/settings.json" >/dev/null 2>&1 && exit 0
  return 0
}
