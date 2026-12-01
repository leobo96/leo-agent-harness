# sourced by tests/run.sh; uses its helpers and variables
echo "== agents frontmatter"
for file in "$ROOT"/agents/*.md; do
  name="$(basename "$file" .md)"
  [[ "$(sed -n 2p "$file")" == "name: $name" ]] || bad "$name: name does not match file"
  sed -n 3p "$file" | grep -q '^description: .' || bad "$name: line 3 must be the description"
  while read -r skill; do
    [[ -n "$(sk "$skill")" ]] || bad "$name: preloads missing skill $skill"
  done < <(sed -n '/^skills:/,/^---/p' "$file" | grep '^  - ' | sed 's/^  - //')
done; ok
