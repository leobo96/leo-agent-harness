#!/usr/bin/env bash
# SessionStart: warn when local staging is behind origin/staging (uses already-fetched refs, no network).
# A stale local staging misleads diffs and branch bases.
set -uo pipefail
root="${CLAUDE_PROJECT_DIR:-$PWD}"
git -C "$root" rev-parse --git-dir >/dev/null 2>&1 || exit 0
git -C "$root" rev-parse --verify -q refs/heads/staging >/dev/null 2>&1 || exit 0
git -C "$root" rev-parse --verify -q refs/remotes/origin/staging >/dev/null 2>&1 || exit 0
behind=$(git -C "$root" rev-list --count staging..origin/staging 2>/dev/null)
[ "${behind:-0}" -gt 0 ] || exit 0
jq -nc --arg m "Local staging is ${behind} commit(s) behind origin/staging (as of the last fetch). Branch from and diff against origin/staging, never the local branch." '{hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $m}}'
exit 0
