# sourced by tests/run.sh; uses its helpers and variables
echo "== marketplace manifest"
MKT="$SRC/.claude-plugin/marketplace.json"; PJ="$ROOT/.claude-plugin/plugin.json"
jq -e . "$MKT" >/dev/null && ok || bad "marketplace.json invalid"
check "marketplace plugin name matches plugin.json" "$(jq -r '.plugins[0].name' "$MKT")" "$(jq -r '.name' "$PJ")"
check "marketplace plugin version matches plugin.json" "$(jq -r '.plugins[0].version' "$MKT")" "$(jq -r '.version' "$PJ")"
check "marketplace source resolves to the leo-coding-harness plugin" "$(cd "$SRC/$(jq -r '.plugins[0].source' "$MKT")" && pwd)" "$ROOT"
