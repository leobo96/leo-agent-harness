#!/usr/bin/env bash
# Run `claude plugin eval` for the leo-plannix skills with the skills actually loaded.
#
# Why: leo-plannix declares dependencies ["leo"], and the eval sandbox has an isolated config with no
# installed plugins, so `claude plugin eval ./plugins/leo-plannix` reports dependency-unsatisfied and the agent
# never sees the skill. This builds a throwaway plugin (core + Plannix skills, scripts and evals,
# no dependency) from the tracked files of HEAD and evals that instead.
#
# Usage: tests/eval-plannix.sh [extra claude plugin eval args]   e.g. --case no-squash-merge-commit --runs 1
# Cost: each case is a real model run; pass --max-cost-usd to cap it.
set -eu
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

git -C "$ROOT" archive HEAD plugins | tar -x -C "$TMP"
mv "$TMP/plugins/leo" "$TMP/plugin" && mv "$TMP/plugins/leo-plannix" "$TMP/plannix" && rm -rf "$TMP/plugins"
mv "$TMP/plugin/".* "$TMP/plugin/"* "$TMP/" 2>/dev/null || true
cp -R "$TMP/plannix/skills/." "$TMP/skills/"
mkdir -p "$TMP/evals" "$TMP/scripts"
cp -R "$TMP/plannix/evals/." "$TMP/evals/"
cp -R "$TMP/plannix/scripts/." "$TMP/scripts/"
rm -rf "$TMP/plannix" "$TMP/plugin"

# Only the Plannix cases: leave the core cases to the plain `claude plugin eval .`.
for dir in "$TMP"/evals/*/; do
  name="$(basename "$dir")"
  [[ -d "$ROOT/plugins/leo-plannix/evals/$name" ]] || rm -rf "$dir"
done

cd "$TMP"
claude plugin eval . --scaffold --trust-plugin --no-publish --ablation none \
  --allow-tools Bash Write Edit "$@"
