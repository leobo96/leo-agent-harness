# sourced by tests/run.sh; uses its helpers and variables
echo "== references resolve"
for file in "${LEO_SKILL_FILES[@]}" "$PX"/skills/*/SKILL.md; do
  dir="$(dirname "$file")"
  while read -r ref; do
    [[ -f "$dir/$ref" ]] || bad "$(basename "$dir"): points at $ref, which does not exist in the skill"
  done < <(grep -vE 'in `leo-|→' "$file" | grep -o 'references/[A-Za-z0-9_./-]*\.md' | sort -u)
done
ok
