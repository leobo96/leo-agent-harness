# sourced by tests/run.sh; uses its helpers and variables
echo "== add-rule"
ARPLUGIN="$WORK/arplugin"; ARREPO="$WORK/arrepo"
mkdir -p "$ARPLUGIN/.claude-plugin" "$ARPLUGIN/skills/leo-demo" "$ARREPO/.agents/plugins/leo-coding-harness/skills/leo-demo" "$ARREPO/.agents/skills/repo-only"
echo '{"name":"leo-coding-harness"}' > "$ARPLUGIN/.claude-plugin/plugin.json"
printf -- '---\nname: leo-demo\ndescription: Use when demo\n---\n\n## Alpha\n- **One.** first\n\n## References\nSee x.\n' > "$ARPLUGIN/skills/leo-demo/SKILL.md"
cp "$ARPLUGIN/skills/leo-demo/SKILL.md" "$ARREPO/.agents/plugins/leo-coding-harness/skills/leo-demo/SKILL.md"
sed 's/leo-demo/repo-only/' "$ARPLUGIN/skills/leo-demo/SKILL.md" > "$ARREPO/.agents/skills/repo-only/SKILL.md"
git -C "$ARREPO" init -q -b main
addrule() { env -u CLAUDE_PLUGIN_ROOT -u LEO_PLUGIN_DIR python3 "$ROOT/bin/leo-add-rule.py" "$@" 2>&1; }
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" --dry-run | grep -q "WOULD ADD" && ok || bad "dry-run should report WOULD ADD"
grep -q Two "$ARPLUGIN/skills/leo-demo/SKILL.md" && bad "dry-run must not write" || ok
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "ADDED \[repo\]" && ok || bad "add-rule should edit the vendored mirror"
check "plugin and mirror stay identical" "$(cmp -s "$ARPLUGIN/skills/leo-demo/SKILL.md" "$ARREPO/.agents/plugins/leo-coding-harness/skills/leo-demo/SKILL.md" && echo same)" "same"
check "bullet lands under its section" "$(sed -n 7,8p "$ARPLUGIN/skills/leo-demo/SKILL.md" | tr '\n' '|')" "- **One.** first|- **Two.** second|"
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "already present" && ok || bad "re-run must be a no-op"
addrule leo-demo Missing "x" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "Sections: Alpha, References" && ok || bad "unknown section should list sections"
addrule leo-demo References "x" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "bullet list" && ok || bad "non-list section must be refused"
addrule leo-demo Alpha "**Three.** third" --plugin "$ARPLUGIN" --repo "$ARREPO" --plugin-only | grep -q "\[repo\]" && bad "--plugin-only must not touch the repo" || ok
mkdir -p "$ARREPO/.agents/plugins/leo-coding-harness/bin"; cp "$ROOT/bin/leo-add-rule.py" "$ARREPO/.agents/plugins/leo-coding-harness/bin/leo-add-rule.py"
(cd "$ARREPO" && env -u CLAUDE_PLUGIN_ROOT -u LEO_PLUGIN_DIR python3 .agents/plugins/leo-coding-harness/bin/leo-add-rule.py leo-demo Alpha "**Four.** fourth" --repo "$ARREPO" 2>&1 | grep -q "plugin source not found") && ok || bad "a vendored script without a plugin source should fail clearly"
(cd "$ARREPO" && env -u CLAUDE_PLUGIN_ROOT LEO_PLUGIN_DIR="$ARPLUGIN" python3 .agents/plugins/leo-coding-harness/bin/leo-add-rule.py leo-demo Alpha "**Four.** fourth" --repo "$ARREPO" 2>&1 | grep -q "ADDED \[plugin\]") && ok || bad "a vendored script should reach the plugin through LEO_PLUGIN_DIR"
addrule repo-only Alpha "**Five.** fifth" --repo "$ARREPO" | grep -q "ADDED \[repo\].*skills/repo-only" && ok || bad "a non-leo skill should edit only the repo skill"
addrule repo-only Alpha "**Six.** sixth" --repo "$ARREPO" | grep -q "\[plugin\]" && bad "a non-leo skill must not touch the plugin" || ok
git -C "$ARREPO" status --porcelain | grep -q '^A ' && bad "add-rule must not stage" || ok
