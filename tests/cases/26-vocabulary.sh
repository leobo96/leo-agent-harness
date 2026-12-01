# sourced by tests/run.sh; uses its helpers and variables
echo "== vocabulary"
check "no reference to the old concept-map path" "$(grep -rl 'repo-concepts' "$SRC/plugins" "$SRC/docs" "$SRC/README.md" | wc -l | tr -d ' ')" "0"
check "vocabulary skill states the undefined-key protocol" "$(grep -c 'A key is undefined' "$(sk leo-vocabulary)/SKILL.md" | tr -d ' ')" "1"
CONCEPT_KEYS="$(awk -F'|' 'NF>=5 && $3 ~ /`/ {print $3}' "$(sk leo-vocabulary)/references/concepts.md" | grep -o '`[A-Z][A-Za-z0-9 -]*`' | tr -d '`' | sort -u)"
while read -r key; do
  grep -qxF "$key" <<<"$CONCEPT_KEYS" || bad "plannix-keys.md defines '$key', which is not in the concept table"
done < <(grep -o '^- \*\*[^:]*:' "$PX/skills/leo-working-with-plannix/references/plannix-keys.md" | sed 's/^- \*\*//; s/:$//')
ok
while read -r file; do
  skill="$(basename "$(dirname "$file")")"
  while read -r key; do
    grep -qxF "$key" <<<"$CONCEPT_KEYS" || bad "$skill: cites key '$key' that is not in the concept table"
  done < <(grep '^Keys: ' "$file" | sed 's/ One undefined.*//; s/([^)]*)//g' | grep -o '`[A-Z][A-Za-z0-9 -]*`' | tr -d '`')
done < <(printf '%s\n' "${LEO_SKILL_FILES[@]}" $(find "$ROOT/skills" -path '*/references/*.md' | sort))
ok
