# sourced by tests/run.sh; uses its helpers and variables
echo "== docs list every skill"
for skilldir in "${LEO_SKILL_DIRS[@]}" "$PX"/skills/*/; do
  skillname="$(basename "$skilldir")"
  cat "$SRC/docs/skills.md" "$SRC/docs/layout.md" | grep -q "$skillname" && ok || bad "docs/skills.md does not mention skill $skillname"
done
