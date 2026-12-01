# sourced by tests/run.sh; uses its helpers and variables
echo "== grit rules"
if [[ -n "$BIOME" && -x "$BIOME" ]]; then
  bash "$ROOT/biome-plugins/test.sh" "$BIOME" >"$WORK/grit.log" 2>&1 && ok || { bad "grit rules"; tail -20 "$WORK/grit.log"; }
else
  echo "(skipped: pass a biome binary as \$1 or BIOME=...)"
fi
