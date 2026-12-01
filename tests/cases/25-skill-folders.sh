# sourced by tests/run.sh; uses its helpers and variables
echo "== skill folders"
check "plugin.json lists the flat skills folder" "$(jq -r '.skills | join(",")' "$ROOT/.claude-plugin/plugin.json")" "./skills/"
for file in "${LEO_SKILL_FILES[@]}"; do
  [[ "$(dirname "$(dirname "$file")")" == "$ROOT/skills" ]] || bad "$(basename "$(dirname "$file")"): skill is not a direct child of skills/"
done
check "no skill is nested inside another skill" "$(find "$ROOT/skills" -mindepth 3 -name SKILL.md | wc -l | tr -d ' ')" "0"
ok
