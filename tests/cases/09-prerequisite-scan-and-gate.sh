# sourced by tests/run.sh; uses its helpers and variables
echo "== prerequisite scan and gate"
REPO="$WORK/repo"; mkdir -p "$REPO/src"; cd "$REPO" || exit 1
git init -q -b main
echo '{}' > tsconfig.json; echo '{}' > biome.json
echo '{"dependencies":{"zod":"4","react":"19"}}' > package.json
printf 'import { xNullableSchema } from "./x";\nexport const a = xNullableSchema.partial();\n' > src/thing.schema.ts
git add tsconfig.json biome.json package.json src/thing.schema.ts
git -c user.email=t@t -c user.name=t commit -qm init
export CLAUDE_PROJECT_DIR="$REPO" CLAUDE_PLUGIN_ROOT="$ROOT"
session="$(python3 "$ROOT/hooks/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext')"
for id in unwrap-nullable biome-plugin-pack logger-port; do echo "$session" | grep -q "$id" && ok || bad "session scan should list $id"; done
mkdir -p .claude && echo '{"unwrap-nullable":{"ignore":true}}' > .claude/prereqs.json
python3 "$ROOT/hooks/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q unwrap-nullable && bad "ignore override must hide unwrap-nullable" || ok
rm -rf .claude
gate() { echo "{\"session_id\":\"suite-$$\",\"tool_input\":{\"file_path\":\"$REPO/src/thing.schema.ts\"}}" | python3 "$ROOT/hooks/leo-prereqs.py" gate | jq -r '.hookSpecificOutput.additionalContext // ""'; }
gate | grep -q unwrap-nullable && ok || bad "gate should fire for unwrap-nullable"
check "gate fires once per session" "$(gate)" ""
rm -rf "${TMPDIR:-/tmp}/leo-prereqs-suite-$$"
mkdir -p src/shared; printf 'export function unwrapNullable() {}\n' > src/shared/unwrap-nullable.ts; git add src/shared/unwrap-nullable.ts
mkdir -p "$WORK/fresh-tmp"
TMPDIR="$WORK/fresh-tmp" python3 "$ROOT/hooks/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q unwrap-nullable && bad "installed util must count as present" || ok
