# sourced by tests/run.sh; uses its helpers and variables
echo "== personal-life plugin and marketplace entries"
PL="$SRC/plugins/leo-personal-life-harness"
MKT="$SRC/.claude-plugin/marketplace.json"

check "leo-personal-life-harness manifest name" "$(jq -r '.name' "$PL/.claude-plugin/plugin.json")" "leo-personal-life-harness"
check "marketplace lists leo-personal-life" "$(jq -r '.plugins[] | select(.name=="leo-personal-life-harness") | .name' "$MKT")" "leo-personal-life-harness"
check "marketplace version matches plugin.json" "$(jq -r '.plugins[] | select(.name=="leo-personal-life-harness") | .version' "$MKT")" "$(jq -r '.version' "$PL/.claude-plugin/plugin.json")"
check "marketplace source resolves to the plugin" "$(cd "$SRC/$(jq -r '.plugins[] | select(.name=="leo-personal-life-harness") | .source' "$MKT")" && pwd)" "$PL"

check "personal-life skills are named for their folders" "$(for f in "$PL"/skills/*/SKILL.md; do d="$(basename "$(dirname "$f")")"; sed -n 2p "$f" | grep -qx "name: $d" || echo "$d"; done | tr '\n' ' ')" ""
check "vendored skills keep a LICENSE" "$(for d in leo-tech-resume-optimizer leo-resume-ats-optimizer leo-cover-letter-generator; do [[ -f "$PL/skills/$d/LICENSE" ]] || echo "$d"; done | tr '\n' ' ')" ""
check "leo-find-skills is vendored with its LICENSE" "$([[ -f "$ROOT/skills/leo-find-skills/SKILL.md" && -f "$ROOT/skills/leo-find-skills/LICENSE" ]] && echo ok || echo missing)" "ok"

check "every marketplace entry matches its plugin.json" "$(jq -r '.plugins[] | .name + " " + .source' "$MKT" | while read -r name source; do [[ "$(jq -r '.name' "$SRC/$source/.claude-plugin/plugin.json" 2>/dev/null)" == "$name" ]] || echo "$name"; done | tr '\n' ' ')" ""
