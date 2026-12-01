# sourced by tests/run.sh; uses its helpers and variables
echo "== marketplace manifest"
MKT="$SRC/.claude-plugin/marketplace.json"; PJ="$ROOT/.claude-plugin/plugin.json"
jq -e . "$MKT" >/dev/null && ok || bad "marketplace.json invalid"
check "marketplace plugin name matches plugin.json" "$(jq -r '.plugins[0].name' "$MKT")" "$(jq -r '.name' "$PJ")"
check "marketplace plugin version matches plugin.json" "$(jq -r '.plugins[0].version' "$MKT")" "$(jq -r '.version' "$PJ")"
check "marketplace source resolves to the leo plugin" "$(cd "$SRC/$(jq -r '.plugins[0].source' "$MKT")" && pwd)" "$ROOT"
check "marketplace plannix version matches its plugin.json" "$(jq -r '.plugins[] | select(.name=="leo-plannix") | .version' "$MKT")" "$(jq -r '.version' "$PX/.claude-plugin/plugin.json")"
check "marketplace plannix source resolves to the plannix plugin" "$(cd "$SRC/$(jq -r '.plugins[1].source' "$MKT")" && pwd)" "$PX"
