# sourced by tests/run.sh; uses its helpers and variables
echo "== installer"
IREPO="$WORK/irepo"; mkdir -p "$IREPO"; cd "$IREPO" || exit 1
git init -q -b main; echo '{}' > tsconfig.json; echo '{"dependencies":{"zod":"4"}}' > package.json
export CLAUDE_PROJECT_DIR="$IREPO"
out1="$(python3 "$ROOT/bin/leo-install.py" install unwrap-nullable)"
echo "$out1" | grep -q "CREATE src/shared/schemas/unwrap-nullable.ts" && ok || bad "install should create unwrap-nullable.ts"
[[ -f "$IREPO/src/shared/schemas/unwrap-nullable.test.ts" ]] && ok || bad "install should create the template test"
out2="$(python3 "$ROOT/bin/leo-install.py" install unwrap-nullable)"
echo "$out2" | grep -q "SKIP (exists)" && ok || bad "second install must skip, never overwrite"
git add tsconfig.json package.json src/shared/schemas/unwrap-nullable.ts
python3 "$ROOT/hooks/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q "unwrap-nullable" && bad "installed util must be detected" || ok
python3 "$ROOT/bin/leo-install.py" install glossary-module 2>&1 | grep -q "placeholder" && ok || bad "placeholder paths must be refused"
