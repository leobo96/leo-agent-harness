# sourced by tests/run.sh; uses its helpers and variables
echo "== skills frontmatter (leo and leo-plannix)"
for file in "${LEO_SKILL_FILES[@]}" "$PX"/skills/*/SKILL.md; do
  dir="$(basename "$(dirname "$file")")"
  [[ "$(sed -n 1p "$file")" == "---" ]] || bad "$dir: missing frontmatter"
  [[ "$(sed -n 2p "$file")" == "name: $dir" ]] || bad "$dir: name does not match folder"
  sed -n 3p "$file" | grep -Eq '^description: (Use when |v2 test-strategy variant)' || bad "$dir: description must start 'Use when '"
done; ok
