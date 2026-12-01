# sourced by tests/run.sh; uses its helpers and variables
echo "== settings installer"
SHOME="$WORK/home"; STARGET="$WORK/settings-target/settings.json"; mkdir -p "$SHOME/.claude" "$(dirname "$STARGET")"
printf '{"permissions":{"allow":["Bash(ls:*)"],"defaultMode":"default"},"env":{"K":"v"},"model":"opus","extra":[1,2]}\n' > "$STARGET"
printf '{"permissions":{"defaultMode":"default"},"keep":"home"}\n' > "$SHOME/.claude/settings.json"
HOME_SUM="$(cksum < "$SHOME/.claude/settings.json")"
inst() { HOME="$SHOME" python3 "$ROOT/bin/leo-install-settings.py" --target "$STARGET" "$@"; }
baks() { ls "$(dirname "$STARGET")" | grep -c 'settings.json.bak-'; }
cp "$STARGET" "$WORK/settings-before.json"
inst --dry-run | grep -q "CHANGE permissions.defaultMode" && ok || bad "dry-run should print a key-level diff"
cmp -s "$STARGET" "$WORK/settings-before.json" && ok || bad "dry-run must not write"
check "dry-run creates no backup" "$(baks)" "0"
inst >/dev/null
check "install sets the nested leaf" "$(jq -r '.permissions.defaultMode' "$STARGET")" "auto"
check "install keeps the permissions sibling" "$(jq -c '.permissions.allow' "$STARGET")" '["Bash(ls:*)"]'
check "install keeps unrelated keys" "$(jq -c '[.env.K, .extra]' "$STARGET")" '["v",[1,2]]'
check "install overwrites a template key" "$(jq -r '.model' "$STARGET")" "sonnet"
check "install keeps booleans typed" "$(jq -r '.verbose | type' "$STARGET")" "boolean"
check "install backs up once" "$(baks)" "1"
cmp -s "$WORK/settings-before.json" "$(ls "$(dirname "$STARGET")"/settings.json.bak-* | head -1)" && ok || bad "backup should hold the original bytes"
cp "$STARGET" "$WORK/settings-after.json"
inst | grep -q "no changes" && ok || bad "second run should report no changes"
cmp -s "$STARGET" "$WORK/settings-after.json" && ok || bad "second run must not rewrite the file"
check "second run creates no backup" "$(baks)" "1"
printf '{not json' > "$STARGET"; cp "$STARGET" "$WORK/settings-bad.json"
inst >/dev/null 2>&1; check "bad JSON is refused with a nonzero exit" "$([[ $? -ne 0 ]] && echo refused)" "refused"
cmp -s "$STARGET" "$WORK/settings-bad.json" && ok || bad "bad JSON must leave the file untouched"
printf '{"permissions":"strict"}\n' > "$STARGET"; cp "$STARGET" "$WORK/settings-shape.json"
inst >/dev/null 2>&1; check "a non-object parent is refused" "$([[ $? -ne 0 ]] && echo refused)" "refused"
cmp -s "$STARGET" "$WORK/settings-shape.json" && ok || bad "a refused merge must leave the file untouched"
rm -f "$STARGET"; inst >/dev/null
check "a missing target is created from the template" "$(jq -S -c . "$STARGET")" "$(jq -S -c . "$ROOT/settings/leo-settings.template.json")"
check "the HOME settings stay untouched" "$(cksum < "$SHOME/.claude/settings.json")" "$HOME_SUM"
SLDIR="$WORK/symlink"; mkdir -p "$SLDIR/real"; printf '{"model":"opus"}\n' > "$SLDIR/real/settings.json"; ln -s "$SLDIR/real/settings.json" "$SLDIR/settings.json"
HOME="$SHOME" python3 "$ROOT/bin/leo-install-settings.py" --target "$SLDIR/settings.json" >/dev/null
[[ -L "$SLDIR/settings.json" ]] && ok || bad "a symlinked target must stay a symlink"
check "the symlink points at the updated file" "$(jq -r '.model' "$SLDIR/real/settings.json")" "sonnet"
[[ "$(ls "$SLDIR/real" | grep -c 'settings.json.bak-')" == "1" ]] && ok || bad "the backup should sit beside the real file"
NSHOME="$WORK/nohome"; mkdir -p "$NSHOME/.claude"; printf '{"model":"opus"}\n' > "$NSHOME/.claude/settings.json"
HOME="$NSHOME" python3 "$ROOT/bin/leo-install-settings.py" >/dev/null
check "no --target edits the HOME settings" "$(jq -r '.model' "$NSHOME/.claude/settings.json")" "sonnet"
check "no --target leaves the other HOME untouched" "$(cksum < "$SHOME/.claude/settings.json")" "$HOME_SUM"
check "the temp-file leftovers are gone" "$(ls -A "$(dirname "$STARGET")" | grep -c '\.tmp$')" "0"
