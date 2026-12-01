# sourced by tests/run.sh; uses its helpers and variables
echo "== manifest"
jq -e . "$ROOT/prereqs/manifest.json" >/dev/null || bad "manifest.json invalid"
while read -r template; do
  [[ -d "$ROOT/$template" ]] || bad "manifest template missing: $template"
done < <(jq -r '.prereqs[].template' "$ROOT/prereqs/manifest.json")
jq -e . "$ROOT/hooks/hooks.json" >/dev/null || bad "hooks.json invalid"
