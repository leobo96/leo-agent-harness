# sourced by tests/run.sh; uses its helpers and variables
echo "== skill folders"
for file in "${LEO_SKILL_FILES[@]}"; do
  group="$(dirname "$(dirname "$file")")"
  rel="./${group#"$ROOT"/}/"
  jq -e --arg p "$rel" '.skills | index($p)' "$ROOT/.claude-plugin/plugin.json" >/dev/null || bad "plugin.json does not list $rel (holds $(basename "$(dirname "$file")"))"
done
while read -r listed; do
  [[ -d "$ROOT/${listed#./}" ]] || bad "plugin.json lists $listed, which does not exist"
done < <(jq -r '.skills[]' "$ROOT/.claude-plugin/plugin.json")
check "no skill sits directly under skills/" "$(ls "$ROOT"/skills/SKILL.md "$ROOT"/skills/*/SKILL.md 2>/dev/null | wc -l | tr -d ' ')" "0"
ok
