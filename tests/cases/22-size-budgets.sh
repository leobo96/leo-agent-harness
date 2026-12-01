# sourced by tests/run.sh; uses its helpers and variables
echo "== size budgets"
check "always-loaded core stays under 2.4 KB" "$([[ $(wc -c < "$ROOT/rules/leo-core.md") -le 2400 ]] && echo ok || echo big)" "ok"
check "every skill description stays under 300 characters" "$(for f in "${LEO_SKILL_FILES[@]}" "$PX"/skills/*/SKILL.md; do sed -n 3p "$f" | awk -v n="$(basename "$(dirname "$f")")" 'length($0) > 313 {print n}'; done | tr '\n' ' ')" ""
check "every leo SKILL.md stays under 9.5 KB" "$(for f in "${LEO_SKILL_FILES[@]}"; do [[ $(wc -c < "$f") -gt 9728 ]] && basename "$(dirname "$f")"; done | tr '\n' ' ')" ""
