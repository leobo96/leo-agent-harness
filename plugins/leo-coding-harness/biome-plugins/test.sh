#!/usr/bin/env bash
# Usage: test.sh [path-to-biome-binary]   (default: biome on PATH)
set -uo pipefail
BIOME="${1:-biome}"
DIR="$(cd "$(dirname "$0")" && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
fail=0
printf '%-34s %-6s %-6s %s\n' RULE BAD GOOD RESULT
for grit in "$DIR"/*.grit; do
  rule="$(basename "$grit" .grit)"
  fx="$DIR/__fixtures__/$rule"
  cfg="$TMP/$rule"; mkdir -p "$cfg"
  printf '{"linter":{"enabled":true},"plugins":["%s"]}' "$grit" > "$cfg/biome.json"
  bad=0; good=0
  for f in "$fx"/bad.ts "$fx"/bad.tsx; do
    [ -f "$f" ] && bad=$((bad + $("$BIOME" lint --config-path="$cfg" --max-diagnostics=none "$f" 2>&1 | grep -c ' plugin ━')))
  done
  for f in "$fx"/good.ts "$fx"/good.tsx; do
    [ -f "$f" ] && good=$((good + $("$BIOME" lint --config-path="$cfg" --max-diagnostics=none "$f" 2>&1 | grep -c ' plugin ━')))
  done
  res=PASS
  if [ "$bad" -eq 0 ] || [ "$good" -ne 0 ]; then res=FAIL; fail=1; fi
  printf '%-34s %-6s %-6s %s\n' "$rule" "$bad" "$good" "$res"
done
exit $fail
