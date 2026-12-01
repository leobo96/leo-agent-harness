# sourced by tests/run.sh; uses its helpers and variables
echo "== agents listed in docs/skills.md"
for file in "$ROOT"/agents/*.md; do
  grep -q "$(basename "$file" .md)" "$SRC/docs/skills.md" || bad "$(basename "$file" .md): not listed in docs/skills.md"
done; ok
