# sourced by tests/run.sh; uses its helpers and variables
echo "== skills, agent and rules moved from ~/.claude"
# bare /name references that are not a plugin skill or a known path/CLI token
for file in "${LEO_SKILL_FILES[@]}" "$PX"/skills/leo-*/SKILL.md; do
  base="$(basename "$(dirname "$file")")"; before=$FAIL
  while read -r ref; do
    [[ -n "$(sk "$ref")" ]] || bad "$base: /leo:$ref has no skill"
  done < <(grep -oE '/leo:leo-[a-z0-9-]+' "$file" | sed 's|^/leo:||' | sort -u)
  while read -r ref; do
    [[ -d "$PX/skills/$ref" ]] || bad "$base: /leo-plannix:$ref has no skill"
  done < <(grep -oE '/leo-plannix:leo-[a-z0-9-]+' "$file" | sed 's|^/leo-plannix:||' | sort -u)
  while read -r ref; do
    [[ -n "$(sk "$ref")" || -d "$PX/skills/$ref" ]] || bad "$base: bare /$ref has no skill"
  done < <(grep -oE '(^|[ `(])/(leo-)?(backport-staging-dev|dev-servers|promote|prune-landed-branches|triage-dependabot|ship|[a-z]+-[a-z-]+)([ `).,:]|$)' "$file" | grep -vE '/(tmp|sst|mcp|canonical|abs|leo-plannix)' | sed -E 's|^[ `(]?/||; s|[ `).,:]$||' | grep -E '^(leo-|squash-|backport-|dev-servers|promote|prune-|triage-|ship$)' | sort -u)
  grep -nE 'memory `[a-z_]+\.md`' "$file" >/dev/null && bad "$base: references a private memory file"
  [[ $FAIL -eq $before ]] && ok
done
[[ -f "$PX/scripts/leo-sentry-triage.mjs" ]] && grep -q 'CLAUDE_PLUGIN_ROOT}/scripts/leo-sentry-triage.mjs' "$PX/skills/leo-working-with-plannix/references/sentry-plannix.md" && ok || bad "the Plannix Sentry values should point at the plugin triage script"
grep -qE '/Users/|~/\.claude/scripts' "${LEO_SKILL_FILES[@]}" "$PX"/skills/leo-*/SKILL.md && bad "skill bodies must not carry personal paths" || ok
grep -rqiE 'plannix|leo-px-' "$ROOT/skills" "$ROOT/agents" "$ROOT/hooks" "$ROOT/rules" && bad "the generic leo plugin must not mention Plannix or its px skills" || ok
jq -e 'has("extraKnownMarketplaces")' "$ROOT/settings/leo-settings.template.json" >/dev/null && bad "settings template must not carry extraKnownMarketplaces" || ok
jq -e 'has("env") or has("hooks") or has("pluginConfigs") or (.permissions | has("allow") or has("deny"))' "$ROOT/settings/leo-settings.template.json" >/dev/null && bad "settings template must hold only portable keys" || ok
