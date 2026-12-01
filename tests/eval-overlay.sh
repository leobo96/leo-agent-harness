#!/usr/bin/env bash
# Run `claude plugin eval` for an overlay plugin's skills (default leo-plannix) with the skills actually loaded.
#
# Why: leo-plannix declares dependencies ["leo"], and the eval sandbox has an isolated config with no
# installed plugins, so `claude plugin eval ./plugins/leo-plannix` reports dependency-unsatisfied and the agent
# never sees the skill. This builds a throwaway plugin (core + Plannix skills, scripts and evals,
# no dependency) from the tracked files of HEAD and evals that instead.
#
# Usage: OVERLAY=leo-cinema-milano tests/eval-overlay.sh [extra claude plugin eval args]   e.g. --case no-squash-merge-commit --runs 1
# Cost: each case is a real model run; pass --max-cost-usd to cap it.
set -eu
OVERLAY="${OVERLAY:-leo-plannix}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP="$(mktemp -d)"
[[ -n "${KEEP_TMP:-}" ]] && echo "keeping $TMP" >&2 || trap 'rm -rf "$TMP"' EXIT

git -C "$ROOT" archive HEAD plugins | tar -x -C "$TMP"
mv "$TMP/plugins/leo" "$TMP/plugin" && mv "$TMP/plugins/$OVERLAY" "$TMP/plannix" && rm -rf "$TMP/plugins"
mv "$TMP/plugin/".* "$TMP/plugin/"* "$TMP/" 2>/dev/null || true
cp -R "$TMP/plannix/skills/." "$TMP/skills/"
mkdir -p "$TMP/evals" "$TMP/scripts"
cp -R "$TMP/plannix/evals/." "$TMP/evals/"
[ -d "$TMP/plannix/scripts" ] && cp -R "$TMP/plannix/scripts/." "$TMP/scripts/" || true
rm -rf "$TMP/plannix" "$TMP/plugin"

# Only the Plannix cases: leave the core cases to the plain `claude plugin eval .`.
for dir in "$TMP"/evals/*/; do
  name="$(basename "$dir")"
  [[ -d "$ROOT/plugins/$OVERLAY/evals/$name" ]] || rm -rf "$dir"
done

cd "$TMP"
claude plugin eval . --scaffold --trust-plugin --no-publish --ablation none \
  --allow-tools Bash Write Edit "$@"
