# sourced by tests/run.sh; uses its helpers and variables
echo "== module generator and skill linking"
MREPO="$WORK/mrepo"; mkdir -p "$MREPO/.agents/skills/alpha"; cd "$MREPO" || exit 1
git init -q -b main; echo '{"dependencies":{"zod":"4"}}' > package.json
export CLAUDE_PROJECT_DIR="$MREPO"
python3 "$ROOT/bin/leo-install.py" install module-generator | grep -q "CREATE scripts/gen-module.ts" && ok || bad "install should create scripts/gen-module.ts"
[[ -f "$MREPO/scripts/gen-module/templates.ts" && -f "$MREPO/scripts/gen-module/__tests__/derive-names.test.ts" ]] && ok || bad "install should copy the generator tree and its tests"
python3 "$ROOT/bin/leo-install.py" install module-generator | grep -q "SKIP (exists)" && ok || bad "second generator install must skip"
ESREPO="$WORK/esrepo"; mkdir -p "$ESREPO"; git -C "$ESREPO" init -q -b main; echo '{}' > "$ESREPO/package.json"
CLAUDE_PROJECT_DIR="$ESREPO" python3 "$ROOT/bin/leo-install.py" install es-module-generator >/dev/null
[[ -f "$ESREPO/scripts/gen-es-module.ts" && -f "$ESREPO/scripts/gen-module/derive-names.ts" ]] && ok || bad "es-module-generator should install its required module-generator"
bash "$ROOT/bin/leo-link-team-skills.sh" >/dev/null 2>&1
[[ -L "$MREPO/.claude/skills/alpha" ]] && ok || bad "link-team-skills should symlink .agents/skills/alpha"
mkdir -p "$MREPO/.agents/plugins/leo-coding-harness/skills/leo-beta"
bash "$ROOT/bin/leo-link-team-skills.sh" >/dev/null 2>&1
[[ -L "$MREPO/.claude/skills/leo-beta" && -d "$MREPO/.claude/skills/leo-beta" ]] && ok || bad "link-team-skills should link vendored plugin skills"
cd "$ROOT" || exit 1
