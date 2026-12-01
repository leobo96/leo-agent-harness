# sourced by tests/run.sh; uses its helpers and variables
echo "== repo values (## Orchestrator keys)"
LV() { (cd "$ORCH" && . "$ROOT/hooks/leo-lib.sh" && "$@"); }
check "repo value reads a key" "$(LV leo_repo_token 'Base branch')" "trunk"
check "integration branch key" "$(LV leo_integration_branch)" "next"
check "release branch key" "$(LV leo_release_branch)" "stable"
check "tracker tool" "$(LV leo_tracker_tool)" "linear"
check "tracker key from team token" "$(LV leo_tracker_key)" "ABC"
check "protected branches follow the roles" "$(LV leo_protected_branches)" "main|master|trunk|next|stable"
check "typecheck command key" "$(LV leo_typecheck_cmd)" "make types"
check "unset key is empty" "$(LV leo_repo_value 'Error monitoring' || true)" ""
check "force-push guard blocks the repo's own release branch" "$(cd "$ORCH" && cmdin 'git push --force origin stable' | bash "$ROOT/hooks/guards/leo-guard-force-push.sh" >/dev/null 2>&1; echo $?)" "2"
check "pr-create guard allows the repo's integration branch" "$(cd "$ORCH" && cmdin 'gh pr create --draft --base next --title x' | bash "$ROOT/hooks/guards/leo-guard-pr-create.sh" >/dev/null 2>&1; echo $?)" "0"
check "pr-create guard blocks an unknown base" "$(cd "$ORCH" && cmdin 'gh pr create --draft --base feature-z --title x' | bash "$ROOT/hooks/guards/leo-guard-pr-create.sh" >/dev/null 2>&1; echo $?)" "2"
