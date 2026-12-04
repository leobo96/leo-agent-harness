# sourced by tests/run.sh; uses its helpers and variables
echo "== shared hook scripts"
cmdin() { jq -nc --arg c "$1" '{tool_input:{command:$c}}'; }
runs() { cmdin "$2" | bash "$(hp "$1")" 2>/dev/null; }
rc() { cmdin "$2" | bash "$(hp "$1")" >/dev/null 2>&1; echo $?; }
decision() { cmdin "$2" | bash "$(hp "$1")" 2>/dev/null | jq -r '.hookSpecificOutput.permissionDecision // ""'; }
check "force-push guard blocks a force-push to staging" "$(rc leo-guard-force-push.sh 'git push --force origin staging')" "2"
check "force-push guard blocks --no-verify" "$(rc leo-guard-force-push.sh 'git push --no-verify origin x')" "2"
check "force-push guard allows a plain push" "$(rc leo-guard-force-push.sh 'git push origin feat/x')" "0"
check "force-push guard allows a force-push to a feature branch" "$(rc leo-guard-force-push.sh 'git push --force-with-lease origin feat/x')" "0"
FPREPO="$(mktemp -d)"; git -C "$FPREPO" init -q -b staging; git -C "$FPREPO" -c user.email=t@t -c user.name=t commit -q --allow-empty -m i
rcd() { jq -nc --arg c "$2" --arg d "$3" '{tool_input:{command:$c},cwd:$d}' | bash "$(hp "$1")" >/dev/null 2>&1; echo $?; }
check "force-push guard blocks a refspec-less force-push on staging" "$(rcd leo-guard-force-push.sh 'git push --force' "$FPREPO")" "2"
check "force-push guard blocks a remote-only force-push on staging" "$(rcd leo-guard-force-push.sh 'git push -f origin' "$FPREPO")" "2"
check "force-push guard blocks pushing HEAD with a lease from staging" "$(rcd leo-guard-force-push.sh 'git push --force-with-lease origin HEAD' "$FPREPO")" "2"
check "force-push guard blocks a branch delete via :staging" "$(rc leo-guard-force-push.sh 'git push origin :staging')" "2"
check "force-push guard blocks git -c k=v push --force to staging" "$(rc leo-guard-force-push.sh 'git -c k=v push --force origin staging')" "2"
check "force-push guard blocks commit -n" "$(rc leo-guard-force-push.sh 'git commit -n -m x')" "2"
check "force-push guard allows commit -am" "$(rc leo-guard-force-push.sh 'git commit -am x')" "0"
git -C "$FPREPO" checkout -q -b feat/x
check "force-push guard allows a refspec-less force-push on a feature branch" "$(rcd leo-guard-force-push.sh 'git push --force' "$FPREPO")" "0"
check "force-push guard allows a dry-run push of staging" "$(rc leo-guard-force-push.sh 'git push -n origin staging')" "0"
rm -rf "$FPREPO"
check "pr-create guard blocks a non-draft PR" "$(rc leo-guard-pr-create.sh 'gh pr create --base staging --title x')" "2"
check "pr-create guard blocks a missing base" "$(rc leo-guard-pr-create.sh 'gh pr create --draft --title x')" "2"
check "pr-create guard allows a draft PR on staging" "$(rc leo-guard-pr-create.sh 'gh pr create --draft --base staging --title x')" "0"
PKREPO="$(mktemp -d)"; git -C "$PKREPO" init -q -b main; printf 'Linear: team `DEV`.\n' > "$PKREPO/CLAUDE.md"
inpk() { (cd "$PKREPO" && cmdin "$1" | bash "$ROOT/hooks/guards/leo-guard-pr-parent-key.sh" 2>/dev/null); }
check "pr-parent-key guard denies two DEV keys" "$(inpk 'gh pr edit 1 --body "closes DEV-100, DEV-101"' | jq -r '.hookSpecificOutput.permissionDecision // ""')" "deny"
check "pr-parent-key guard denies part-of a key" "$(inpk 'gh pr edit 1 --body "part of DEV-100"' | jq -r '.hookSpecificOutput.permissionDecision // ""')" "deny"
check "pr-parent-key guard allows one key" "$(inpk 'gh pr edit 1 --body "closes DEV-100"')" ""
git -C "$PKREPO" checkout -q -b feat/DEV-7
check "pr-parent-key guard counts the branch key" "$(inpk 'gh pr edit 1 --body "closes DEV-100"' | jq -r '.hookSpecificOutput.permissionDecision // ""')" "deny"
rm "$PKREPO/CLAUDE.md"
check "pr-parent-key guard is silent without a configured team key" "$(inpk 'gh pr edit 1 --body "closes DEV-100, DEV-101"')" ""
rm -rf "$PKREPO"
pw="playwright"
check "test-invocation guard blocks watch-mode test-ct" "$(rc leo-guard-test-invocation.sh 'pnpm test-ct')" "2"
check "test-invocation guard allows Playwright with one worker" "$(rc leo-guard-test-invocation.sh "pnpm exec $pw test --workers=1 a.spec.ts")" "0"
check "test-invocation guard allows vitest run" "$(rc leo-guard-test-invocation.sh 'pnpm exec vitest run --project=component a.ct.test.tsx')" "0"
check "aws-stripe guard asks on a destructive aws verb" "$(decision leo-guard-aws-stripe-destructive.sh 'aws dynamodb delete-table --table-name t')" "ask"
check "aws-stripe guard asks with a boolean global flag before the service" "$(decision leo-guard-aws-stripe-destructive.sh 'aws --no-cli-pager dynamodb delete-table --table-name t')" "ask"
check "aws-stripe guard asks with a flag after the service" "$(decision leo-guard-aws-stripe-destructive.sh 'aws dynamodb --profile x delete-table --table-name t')" "ask"
check "aws-stripe guard allows a read with global flags" "$(runs leo-guard-aws-stripe-destructive.sh 'aws --no-cli-pager dynamodb --profile x scan --table-name t')" ""
check "aws-stripe guard asks on s3 rm with a flag after the service" "$(decision leo-guard-aws-stripe-destructive.sh 'aws s3 --profile x rm s3://b/k')" "ask"
check "aws-stripe guard asks on a Stripe live call" "$(decision leo-guard-aws-stripe-destructive.sh 'stripe customers create --live')" "ask"
check "aws-stripe guard allows a read-only aws call" "$(runs leo-guard-aws-stripe-destructive.sh 'aws sts get-caller-identity')" ""
export LEO_PROD_HOST_PATTERN='(api|app)\.plannix\.co'
check "prod-curl-pkill guard asks on a prod write" "$(decision leo-guard-prod-curl-pkill.sh 'curl -X POST https://api.plannix.co/x')" "ask"
check "prod-curl-pkill guard denies pkill" "$(decision leo-guard-prod-curl-pkill.sh 'pkill node')" "deny"
check "prod-curl-pkill guard allows a prod GET" "$(runs leo-guard-prod-curl-pkill.sh 'curl https://api.plannix.co/x')" ""
ORCH="$WORK/orch"; mkdir -p "$ORCH"; git -C "$ORCH" init -q -b main
cat > "$ORCH/CLAUDE.md" <<'MD'
## Orchestrator
- **Base branch:** `trunk`
- **Integration branch:** `next`
- **Release branch:** `stable`
- **Tracker:** Linear, team `ABC`.
- **Human-only statuses:** `Shipped / Closed`, `Done`
- **Copy language:** Italian
- **Typecheck command:** `make types`
MD
linear() { jq -nc --arg s "$2" '{tool_name:"mcp__claude_ai_Linear__save_issue",tool_input:{id:"ABC-1",state:$s}}' | (cd "$ORCH" && bash "$(hp "$1")" 2>/dev/null); }
check "tracker guard blocks a human-only status" "$(linear leo-guard-tracker-status.sh 'Shipped'; echo $?)" "2"
check "tracker guard asks on a state given as an ID" "$(linear leo-guard-tracker-status.sh 0b1b2c3d-0000-4000-8000-000000000000 | jq -r '.hookSpecificOutput.permissionDecision')" "ask"
check "tracker guard allows In Progress" "$(linear leo-guard-tracker-status.sh 'In Progress')" ""
check "tracker guard is inert without a Tracker key" "$(jq -nc '{tool_input:{id:"X-1",state:"Done"}}' | (cd "$GREPO" && bash "$ROOT/hooks/guards/leo-guard-tracker-status.sh" 2>&1; echo $?))" "0"
check "tracker guard ignores another tracker's tool" "$(jq -nc '{tool_name:"mcp__jira__update_issue",tool_input:{id:"X-1",state:"Done"}}' | (cd "$ORCH" && bash "$ROOT/hooks/guards/leo-guard-tracker-status.sh" 2>&1; echo $?))" "0"
check "subagent model guard blocks an unset model" "$(echo '{"tool_input":{}}' | python3 "$ROOT/hooks/guards/leo-guard-subagent-model.py" >/dev/null 2>&1; echo $?)" "2"
check "subagent model guard allows an explicit model" "$(echo '{"tool_input":{"model":"sonnet"}}' | python3 "$ROOT/hooks/guards/leo-guard-subagent-model.py" 2>&1; echo $?)" "0"
check "linear body guard denies a new issue without a TL;DR" "$(jq -nc '{tool_input:{description:"x"}}' | (cd "$ORCH" && bash "$ROOT/hooks/guards/leo-guard-linear-issue-body.sh") | jq -r '.hookSpecificOutput.permissionDecision')" "deny"
check "linear body guard is inert without a Tracker key" "$(jq -nc '{tool_input:{description:"x"}}' | (cd "$GREPO" && bash "$ROOT/hooks/guards/leo-guard-linear-issue-body.sh" 2>&1))" ""
check "linear body guard ignores an update" "$(jq -nc '{tool_input:{id:"X-1",description:"x"}}' | (cd "$ORCH" && bash "$ROOT/hooks/guards/leo-guard-linear-issue-body.sh" 2>&1))" ""
HREPO="$WORK/hrepo"; mkdir -p "$HREPO/db/migrations"; git -C "$HREPO" init -q -b main
echo a > "$HREPO/db/migrations/001.sql"; echo a > "$HREPO/tracked.txt"
git -C "$HREPO" add db/migrations/001.sql tracked.txt; git -C "$HREPO" -c user.email=t@t -c user.name=t commit -qm i
echo b >> "$HREPO/tracked.txt"
lockg() { jq -nc --arg f "$1" '{tool_input:{file_path:$f}}' | bash "$ROOT/hooks/guards/leo-guard-lockfiles.sh" | jq -r '.hookSpecificOutput.permissionDecision // ""'; }
check "lockfile guard asks on a tracked migration file" "$(lockg "$HREPO/db/migrations/001.sql")" "ask"
echo b > "$HREPO/db/migrations/002.sql"
check "lockfile guard allows a new untracked migration file" "$(lockg "$HREPO/db/migrations/002.sql")" ""
mp() { cmdin "$1" | (cd "$HREPO" && bash "$ROOT/hooks/checks/leo-check-merge-preconditions.sh") | jq -r '.hookSpecificOutput.additionalContext // ""'; }
mp 'gh pr merge 1 --squash' | grep -q "dirty working tree" && ok || bad "merge preconditions should warn on a dirty tree"
check "merge preconditions ignore other commands" "$(mp 'ls')" ""
FAKEBIN="$WORK/fakebin"; mkdir -p "$FAKEBIN"
printf '#!/usr/bin/env bash\necho "build fail 1m"\nexit 1\n' > "$FAKEBIN/gh"; chmod +x "$FAKEBIN/gh"
gate_pr() { cmdin "$1" | PATH="$FAKEBIN:$PATH" bash "$ROOT/hooks/guards/leo-merge-ci-gate.sh" | jq -r '.hookSpecificOutput.permissionDecision // ""'; }
check "merge gate denies a merge with failing checks" "$(gate_pr 'gh pr merge 1 --squash')" "deny"
check "merge gate honours skip-ci-gate" "$(gate_pr 'gh pr merge 1 --squash # skip-ci-gate')" ""
check "merge gate ignores other commands" "$(gate_pr 'gh pr view 1')" ""
printf '#!/usr/bin/env bash\nprintf "%%s\\n" "$*" > "%s/args"\necho "build fail 1m"\nexit 1\n' "$WORK" > "$FAKEBIN/gh"
gate_args() { gate_pr "$1" >/dev/null; cat "$WORK/args"; }
check "merge gate finds the PR number after flags" "$(gate_args 'gh pr merge --squash 123')" "pr checks 123"
check "merge gate finds the PR number after a value flag" "$(gate_args 'gh pr merge --squash --body "fix: a b" 123 --delete-branch')" "pr checks 123"
check "merge gate finds the PR number after -b with an unquoted value" "$(gate_args 'gh pr merge -b msg 456')" "pr checks 456"
check "merge gate passes -R after the number" "$(gate_args 'gh pr merge --squash 123 -R org/repo')" "pr checks 123 -R org/repo"
check "merge gate uses the current branch without a selector" "$(gate_args 'gh pr merge --squash')" "pr checks"
check "merge gate stops the selector at a chained command" "$(gate_args 'gh pr merge --squash && git pull origin main')" "pr checks"
printf '#!/usr/bin/env bash\nexit 0\n' > "$FAKEBIN/gh"
check "merge gate allows a merge with green checks" "$(gate_pr 'gh pr merge 1 --squash')" ""
printf '#!/usr/bin/env bash\nprintf "bug\\nHOLD\\n"\n' > "$FAKEBIN/gh"
mp_hold() { cmdin "$1" | (cd "$CREPO0" && PATH="$FAKEBIN:$PATH" bash "$ROOT/hooks/checks/leo-check-merge-preconditions.sh") | jq -r '.hookSpecificOutput.additionalContext // ""'; }
CREPO0="$WORK/crepo0"; mkdir -p "$CREPO0"; git -C "$CREPO0" init -q -b main; printf 'Linear: team `DEV`.\n' > "$CREPO0/CLAUDE.md"; git -C "$CREPO0" -c user.email=t@t -c user.name=t commit -q --allow-empty -m i
mp_hold 'gh pr merge --squash 123' | grep -q "PR 123 is labelled HOLD" && ok || bad "merge preconditions should warn on a HOLD-labelled PR"
mp_hold 'gh pr merge --squash --body "fix 12" 123' | grep -q "PR 123 is labelled HOLD" && ok || bad "HOLD warning should find the PR after a quoted value flag"
printf '#!/usr/bin/env bash\nprintf "bug\\n"\n' > "$FAKEBIN/gh"
check "merge preconditions stay silent on a PR without HOLD" "$(mp_hold 'gh pr merge 123')" ""
printf '#!/usr/bin/env bash\nif [ "$2" = list ]; then printf "[{\\"number\\":9,\\"files\\":[{\\"path\\":\\"a.ts\\"}]}]"; else printf "{\\"number\\":1,\\"baseRefName\\":\\"staging\\",\\"title\\":\\"x\\",\\"headRefName\\":\\"b\\",\\"files\\":[{\\"path\\":\\"a.ts\\"}]}"; fi\n' > "$FAKEBIN/gh"
mp_hold 'gh pr merge 1' | grep -q "no DEV key" && ok || bad "merge preconditions should warn when the PR has no DEV key"
mp_hold 'gh pr merge 1' | grep -q "same files: #9" && ok || bad "merge preconditions should warn on an open PR touching the same files"
wtc() { echo '{}' | CLAUDE_PROJECT_DIR="$1" bash "$ROOT/hooks/checks/leo-check-worktree-clean.sh" | jq -r '.hookSpecificOutput.additionalContext // ""'; }
wtc "$HREPO" | grep -q "uncommitted changes" && ok || bad "worktree-clean should report a dirty tree"
CREPO="$WORK/crepo"; mkdir -p "$CREPO"; git -C "$CREPO" init -q -b main; git -C "$CREPO" -c user.email=t@t -c user.name=t commit -q --allow-empty -m i
check "worktree-clean is silent on a clean tree" "$(wtc "$CREPO")" ""
apos() { jq -nc --arg f "$1" --arg s "$2" '{tool_input:{file_path:$f,new_string:$s}}' | (cd "${APOS_DIR:-$ORCH}" && bash "$ROOT/hooks/checks/leo-check-italian-apostrophe.sh") | jq -r '.hookSpecificOutput.additionalContext // ""'; }
apos "/r/src/x.glossary.ts" "l'anno" | grep -q "Straight apostrophe" && ok || bad "apostrophe check should flag a straight apostrophe in glossary copy"
check "apostrophe check allows the curly apostrophe" "$(apos "/r/src/x.glossary.ts" "l’anno")" ""
APOS_DIR="$GREPO" check "apostrophe check is inert without Copy language Italian" "$(APOS_DIR="$GREPO" apos "/r/src/x.glossary.ts" "l'anno")" ""
check "apostrophe check ignores other files" "$(apos "/r/src/x.ts" "l'anno")" ""
for hook in leo-guard-force-push leo-guard-aws-stripe-destructive leo-guard-tracker-status leo-check-merge-preconditions leo-merge-ci-gate leo-check-worktree-clean leo-check-italian-apostrophe; do
  grep -q "$hook\." "$ROOT/hooks/hooks.json" && ok || bad "hooks.json should register $hook"
done
for hook in leo-guard-pr-create leo-guard-pr-parent-key leo-guard-prod-curl-pkill leo-guard-test-invocation; do
  [[ -f "$(hp "$hook.sh")" ]] && ok || bad "$hook.sh should ship in the plugin"
  grep -q "$hook" "$ROOT/hooks/hooks.json" && ok || bad "hooks.json should register $hook"
done
jq -e '.hooks.SessionStart' "$ROOT/hooks/hooks.json" >/dev/null && ok || bad "hooks.json should register session hooks"
while read -r hookcmd; do
  hookfile="$(printf '%s' "$hookcmd" | sed -nE 's|.*\$\{CLAUDE_PLUGIN_ROOT\}/(hooks/[^" ]+).*|\1|p')"
  [[ -n "$hookfile" && -f "$ROOT/$hookfile" ]] && ok || bad "hooks.json command does not resolve to a script: $hookcmd"
done < <(jq -r '.. | .command? // empty' "$ROOT/hooks/hooks.json")
