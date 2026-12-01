# sourced by tests/run.sh; uses its helpers and variables
echo "== rename dictionary is fully applied"
[[ "$(python3 "$SRC/archive/leo-apply-renames.py" "$SRC/plugins" "$SRC/tests" "$SRC/README.md" "$SRC/CHANGELOG.md" "$SRC/docs/layout.md" "$SRC/docs/skills.md" "$SRC/docs/repo-values.md" "$SRC/docs/settings.md" "$SRC/docs/companions.md" "$SRC/docs/contributing" "$SRC/docs/enforcement.md" --dry-run | tail -1)" == "0 change(s) (dry run)" ]] || bad "archive/leo-renames.tsv has renames not yet applied in this repo"
ok
