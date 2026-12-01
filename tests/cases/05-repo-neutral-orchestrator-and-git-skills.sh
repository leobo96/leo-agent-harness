# sourced by tests/run.sh; uses its helpers and variables
echo "== repo-neutral orchestrator and git skills"
for file in "$ROOT/agents/leo-orchestrator.md" "$(sk leo-git-and-release-workflow)/SKILL.md" "$(sk leo-stored-shape-migration)/SKILL.md"; do
  grep -n -iE 'plannix|apps/web|apps/plannix|staging|origin/dev' "$file" >/dev/null && bad "$(basename "$(dirname "$file")")/$(basename "$file"): repo-specific literal (plannix, apps/web, apps/plannix, staging, origin/dev)"
done; ok
