#!/usr/bin/env bash
# Regression suite: skills frontmatter, manifest, hook checks, prerequisite scan + gate, Grit rules.
# Usage: tests/run.sh [path-to-biome-binary]   (Grit step is skipped without a biome binary)
set -u
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT="$SRC/plugins/leo"
PX="$SRC/plugins/leo-plannix"
CM="$SRC/plugins/leo-cinema-milano"
BIOME="${1:-${BIOME:-}}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
PASS=0; FAIL=0
sk() { find "$ROOT/skills" -mindepth 2 -maxdepth 3 -type d -name "$1" | head -1; }
LEO_SKILL_FILES=(); while IFS= read -r f; do LEO_SKILL_FILES+=("$f"); done < <(find "$ROOT/skills" -name SKILL.md | sort)
LEO_SKILL_DIRS=(); for f in "${LEO_SKILL_FILES[@]}"; do LEO_SKILL_DIRS+=("$(dirname "$f")/"); done
hp() { find "$ROOT/hooks" -name "$1" -type f | head -1; }
ok()   { PASS=$((PASS+1)); }
bad()  { FAIL=$((FAIL+1)); echo "FAIL: $1"; }
check() { if [[ "$2" == "$3" ]]; then ok; else bad "$1 (expected '$3', got '$2')"; fi; }

echo "== skills frontmatter (leo and leo-plannix)"
for file in "${LEO_SKILL_FILES[@]}" "$PX"/skills/*/SKILL.md "$CM"/skills/*/SKILL.md; do
  dir="$(basename "$(dirname "$file")")"
  [[ "$(sed -n 1p "$file")" == "---" ]] || bad "$dir: missing frontmatter"
  [[ "$(sed -n 2p "$file")" == "name: $dir" ]] || bad "$dir: name does not match folder"
  sed -n 3p "$file" | grep -Eq '^description: (Use when |v2 test-strategy variant)' || bad "$dir: description must start 'Use when '"
done; ok

echo "== agents frontmatter"
for file in "$ROOT"/agents/*.md; do
  name="$(basename "$file" .md)"
  [[ "$(sed -n 2p "$file")" == "name: $name" ]] || bad "$name: name does not match file"
  sed -n 3p "$file" | grep -q '^description: .' || bad "$name: line 3 must be the description"
  while read -r skill; do
    [[ -n "$(sk "$skill")" ]] || bad "$name: preloads missing skill $skill"
  done < <(sed -n '/^skills:/,/^---/p' "$file" | grep '^  - ' | sed 's/^  - //')
done; ok

echo "== rename dictionary is fully applied"
[[ "$(python3 "$SRC/scripts/leo-apply-renames.py" "$SRC/plugins" "$SRC/tests" "$SRC/README.md" "$SRC/CHANGELOG.md" "$SRC/docs/layout.md" "$SRC/docs/skills.md" "$SRC/docs/repo-values.md" "$SRC/docs/settings.md" "$SRC/docs/companions.md" "$SRC/docs/contributing" "$SRC/docs/enforcement.md" --dry-run | tail -1)" == "0 change(s) (dry run)" ]] || bad "scripts/leo-renames.tsv has renames not yet applied in this repo"
ok

echo "== agents listed in docs/skills.md"
for file in "$ROOT"/agents/*.md; do
  grep -q "$(basename "$file" .md)" "$SRC/docs/skills.md" || bad "$(basename "$file" .md): not listed in docs/skills.md"
done; ok

echo "== repo-neutral orchestrator and git skills"
for file in "$ROOT/agents/leo-orchestrator.md" "$(sk leo-git-and-release-workflow)/SKILL.md" "$(sk leo-release-sequencing)/SKILL.md"; do
  grep -n -iE 'plannix|apps/web|apps/plannix|staging|origin/dev' "$file" >/dev/null && bad "$(basename "$(dirname "$file")")/$(basename "$file"): repo-specific literal (plannix, apps/web, apps/plannix, staging, origin/dev)"
done; ok

echo "== manifest"
jq -e . "$ROOT/prereqs/manifest.json" >/dev/null || bad "manifest.json invalid"
while read -r template; do
  [[ -d "$ROOT/$template" ]] || bad "manifest template missing: $template"
done < <(jq -r '.prereqs[].template' "$ROOT/prereqs/manifest.json")
jq -e . "$ROOT/hooks/hooks.json" >/dev/null || bad "hooks.json invalid"

echo "== marketplace manifest"
MKT="$SRC/.claude-plugin/marketplace.json"; PJ="$ROOT/.claude-plugin/plugin.json"
jq -e . "$MKT" >/dev/null && ok || bad "marketplace.json invalid"
check "marketplace plugin name matches plugin.json" "$(jq -r '.plugins[0].name' "$MKT")" "$(jq -r '.name' "$PJ")"
check "marketplace plugin version matches plugin.json" "$(jq -r '.plugins[0].version' "$MKT")" "$(jq -r '.version' "$PJ")"
check "marketplace source resolves to the leo plugin" "$(cd "$SRC/$(jq -r '.plugins[0].source' "$MKT")" && pwd)" "$ROOT"
check "marketplace cinema-milano version matches its plugin.json" "$(jq -r '.plugins[] | select(.name=="leo-cinema-milano") | .version' "$MKT")" "$(jq -r '.version' "$CM/.claude-plugin/plugin.json")"
check "marketplace plannix version matches its plugin.json" "$(jq -r '.plugins[] | select(.name=="leo-plannix") | .version' "$MKT")" "$(jq -r '.version' "$PX/.claude-plugin/plugin.json")"
check "marketplace plannix source resolves to the plannix plugin" "$(cd "$SRC/$(jq -r '.plugins[1].source' "$MKT")" && pwd)" "$PX"

echo "== style hook"
hook() { echo "{\"tool_input\":{\"file_path\":\"$1\"}}" | bash "$ROOT/hooks/checks/leo-check-ts-core.sh" | jq -r '.hookSpecificOutput.additionalContext // ""'; }
mkdir -p "$WORK/hook/modules/plan/ui" "$WORK/hook/modules/plan/api" "$WORK/hook/components/ui"
printf '// previously this mapped values\n// second\n// third\nconst total = rows.map(r => r.n);\nconst o = { value: input ?? undefined };\nconst v = data as unknown as Foo;\nconst d = date.toLocaleDateString();\nconst s = x.scan();\nconsole.warn("x");\n' > "$WORK/hook/bad.ts"
for needle in "History in a comment" "longer than 2 lines" "'as' cast" "Assigning undefined" "Single-letter" "toLocale" "console.warn"; do
  hook "$WORK/hook/bad.ts" | grep -q "$needle" && ok || bad "hook bad.ts should flag: $needle"
done
printf '// Old clients still send camelCase.\nconst total = rows.map((row) => row.amount);\nconst base = { ...(input != null && { value: input }) };\nconst list = ["a"] as const;\n' > "$WORK/hook/good.ts"
check "hook good.ts silent" "$(hook "$WORK/hook/good.ts")" ""
printf 'import { useRouter } from "next/router";\nexport const Plan = () => { const go = useCallback(() => 1, []); return <input />; };\n' > "$WORK/hook/modules/plan/ui/bad.tsx"
for needle in "useCallback/useMemo" "Raw <input>" "next/router or next/navigation"; do
  hook "$WORK/hook/modules/plan/ui/bad.tsx" | grep -q "$needle" && ok || bad "hook bad.tsx should flag: $needle"
done
printf 'export const Input = () => <input />;\n' > "$WORK/hook/components/ui/input.tsx"
hook "$WORK/hook/components/ui/input.tsx" | grep -q "Raw <input>" && bad "raw <input> must be allowed in */components/ui/*" || ok
printf 'export const submitPlan = (body: unknown) => planSchema.parse(body);\n' > "$WORK/hook/modules/plan/api/submit-plan.ts"
hook "$WORK/hook/modules/plan/api/submit-plan.ts" | grep -q "Client-side .parse()" && ok || bad "hook should flag client-side .parse()"
printf 'const meta = {\n  title: "Foo/Bar",\n  component: Foo,\n};\n' > "$WORK/hook/x.stories.tsx"
hook "$WORK/hook/x.stories.tsx" | grep -q "title:" && ok || bad "hook should flag story title"
printf 'const ok = await page.isVisible().catch(() => false);\n' > "$WORK/hook/x.spec.ts"
hook "$WORK/hook/x.spec.ts" | grep -q "Silent-pass" && ok || bad "hook should flag silent-pass guard"

echo "== prerequisite scan and gate"
REPO="$WORK/repo"; mkdir -p "$REPO/src"; cd "$REPO" || exit 1
git init -q -b main
echo '{}' > tsconfig.json; echo '{}' > biome.json
echo '{"dependencies":{"zod":"4","react":"19"}}' > package.json
printf 'import { xNullableSchema } from "./x";\nexport const a = xNullableSchema.partial();\n' > src/thing.schema.ts
git add tsconfig.json biome.json package.json src/thing.schema.ts
git -c user.email=t@t -c user.name=t commit -qm init
export CLAUDE_PROJECT_DIR="$REPO" CLAUDE_PLUGIN_ROOT="$ROOT"
session="$(python3 "$ROOT/hooks/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext')"
for id in unwrap-nullable biome-plugin-pack logger-port; do echo "$session" | grep -q "$id" && ok || bad "session scan should list $id"; done
mkdir -p .claude && echo '{"unwrap-nullable":{"ignore":true}}' > .claude/prereqs.json
python3 "$ROOT/hooks/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q unwrap-nullable && bad "ignore override must hide unwrap-nullable" || ok
rm -rf .claude
gate() { echo "{\"session_id\":\"suite-$$\",\"tool_input\":{\"file_path\":\"$REPO/src/thing.schema.ts\"}}" | python3 "$ROOT/hooks/leo-prereqs.py" gate | jq -r '.hookSpecificOutput.additionalContext // ""'; }
gate | grep -q unwrap-nullable && ok || bad "gate should fire for unwrap-nullable"
check "gate fires once per session" "$(gate)" ""
rm -rf "${TMPDIR:-/tmp}/leo-prereqs-suite-$$"
mkdir -p src/shared; printf 'export function unwrapNullable() {}\n' > src/shared/unwrap-nullable.ts; git add src/shared/unwrap-nullable.ts
mkdir -p "$WORK/fresh-tmp"
TMPDIR="$WORK/fresh-tmp" python3 "$ROOT/hooks/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q unwrap-nullable && bad "installed util must count as present" || ok

echo "== installer"
IREPO="$WORK/irepo"; mkdir -p "$IREPO"; cd "$IREPO" || exit 1
git init -q -b main; echo '{}' > tsconfig.json; echo '{"dependencies":{"zod":"4"}}' > package.json
export CLAUDE_PROJECT_DIR="$IREPO"
out1="$(python3 "$ROOT/bin/leo-install.py" install unwrap-nullable)"
echo "$out1" | grep -q "CREATE src/shared/schemas/unwrap-nullable.ts" && ok || bad "install should create unwrap-nullable.ts"
[[ -f "$IREPO/src/shared/schemas/unwrap-nullable.test.ts" ]] && ok || bad "install should create the template test"
out2="$(python3 "$ROOT/bin/leo-install.py" install unwrap-nullable)"
echo "$out2" | grep -q "SKIP (exists)" && ok || bad "second install must skip, never overwrite"
git add tsconfig.json package.json src/shared/schemas/unwrap-nullable.ts
python3 "$ROOT/hooks/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q "unwrap-nullable" && bad "installed util must be detected" || ok
python3 "$ROOT/bin/leo-install.py" install glossary-module 2>&1 | grep -q "placeholder" && ok || bad "placeholder paths must be refused"

echo "== git and workflow guards"
guard() { jq -nc --arg c "$2" '{tool_input:{command:$c}}' | bash "$(hp "$1")" >/dev/null 2>&1; echo $?; }
check "blocks blanket add -A" "$(guard leo-guard-git-footguns.sh 'git add -A')" "2"
check "blocks blanket add ." "$(guard leo-guard-git-footguns.sh 'git -C /x add .')" "2"
check "blocks stash" "$(guard leo-guard-git-footguns.sh 'git stash')" "2"
check "allows explicit paths" "$(guard leo-guard-git-footguns.sh 'git add a.ts b.ts')" "0"
check "allows stash list" "$(guard leo-guard-git-footguns.sh 'git stash list')" "0"
check "blocks foreground rm -rf on a worktree" "$(guard leo-guard-worktree-rm.sh 'rm -rf /r/.claude/worktrees/x')" "2"
check "allows background rm -rf on a worktree" "$(guard leo-guard-worktree-rm.sh 'rm -rf /r/.claude/worktrees/x >/dev/null 2>&1 &')" "0"
check "allows rm -rf elsewhere" "$(guard leo-guard-worktree-rm.sh 'rm -rf /tmp/x')" "0"
echo '{"tool_input":{"file_path":"/r/pnpm-lock.yaml"}}' | bash "$ROOT/hooks/guards/leo-guard-lockfiles.sh" | grep -q '"ask"' && ok || bad "lockfile edit should ask"
check "lockfile guard ignores other files" "$(echo '{"tool_input":{"file_path":"/r/a.ts"}}' | bash "$ROOT/hooks/guards/leo-guard-lockfiles.sh")" ""
GREPO="$WORK/grepo"; mkdir -p "$GREPO"; git -C "$GREPO" init -q -b main; git -C "$GREPO" -c user.email=t@t -c user.name=t commit -q --allow-empty -m i
GSHA="$(git -C "$GREPO" rev-parse --short HEAD)"
pushed() { jq -nc --arg c "$1" --arg d "$GREPO" --arg o "   ${GSHA}..${GSHA}  x -> x" '{tool_input:{command:$c},cwd:$d,tool_response:{stdout:$o}}' | bash "$ROOT/hooks/reports/leo-report-push-sha.sh"; }
pushed "git push origin x" | grep -q "gh run list --commit" && ok || bad "a push should report the CI lookup"
check "push report ignores other commands" "$(pushed 'git status')" ""
echo '{"scripts":{}}' > "$GREPO/package.json"
check "typecheck hook skips repos without a check script" "$(jq -nc --arg c 'git push origin x' '{tool_input:{command:$c}}' | (cd "$GREPO" && bash "$ROOT/hooks/guards/leo-pre-push-typecheck.sh" 2>&1))" ""
check "typecheck hook ignores non-push commands" "$(echo '{"tool_input":{"command":"ls"}}' | bash "$ROOT/hooks/guards/leo-pre-push-typecheck.sh" 2>&1)" ""
TCBIN="$WORK/tcbin"; mkdir -p "$TCBIN"
cat > "$TCBIN/pnpm" <<'EOF'
#!/usr/bin/env bash
case "$FAKE_PNPM_MODE" in
  ts) echo 'src/a.ts(1,1): error TS2322: Type string is not assignable to number'; exit 1 ;;
  crash) printf 'turbo crashed\nELIFECYCLE Command failed with exit code 1\n'; exit 1 ;;
  *) echo 'all good'; exit 0 ;;
esac
EOF
chmod +x "$TCBIN/pnpm"
tcrepo() { local r="$WORK/tc-$1"; mkdir -p "$r"; git -C "$r" init -q -b main; git -C "$r" -c user.email=t@t -c user.name=t commit -q --allow-empty -m i; echo '{"scripts":{"check":"x"}}' > "$r/package.json"; echo "$r"; }
tcpush() { jq -nc --arg c 'git push origin x' '{tool_input:{command:$c}}' | (cd "$2" && PATH="$TCBIN:$PATH" FAKE_PNPM_MODE="$1" bash "$ROOT/hooks/guards/leo-pre-push-typecheck.sh" 2>/dev/null); }
check "typecheck hook blocks on a TS error" "$(tcpush ts "$(tcrepo ts)" | jq -r '.decision + "|" + (.reason | contains("error TS2322") | tostring)')" "block|true"
check "typecheck hook blocks on a non-TS failure and shows the output tail" "$(tcpush crash "$(tcrepo crash)" | jq -r '.decision + "|" + (.reason | contains("ELIFECYCLE") | tostring)')" "block|true"
check "typecheck hook allows a passing check" "$(tcpush ok "$(tcrepo ok)")" ""
check "load-core injects the core rules without CLAUDE_PLUGIN_ROOT" "$(env -u CLAUDE_PLUGIN_ROOT bash "$ROOT/hooks/leo-load-core.sh" | jq -r '.hookSpecificOutput.additionalContext' | head -1)" "$(head -1 "$ROOT/rules/leo-core.md")"
check "load-core honours CLAUDE_PLUGIN_ROOT" "$(CLAUDE_PLUGIN_ROOT="$ROOT" bash "$ROOT/hooks/leo-load-core.sh" | jq -r '.hookSpecificOutput.additionalContext' | head -1)" "$(head -1 "$ROOT/rules/leo-core.md")"
jq -e '.hooks.PreToolUse and .hooks.Stop' "$ROOT/hooks/hooks.json" >/dev/null && ok || bad "hooks.json should register the guards"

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
check "pr-parent-key guard asks on two DEV keys" "$(inpk 'gh pr edit 1 --body "closes DEV-100, DEV-101"' | jq -r '.hookSpecificOutput.permissionDecision // ""')" "ask"
check "pr-parent-key guard asks on part-of a key" "$(inpk 'gh pr edit 1 --body "part of DEV-100"' | jq -r '.hookSpecificOutput.permissionDecision // ""')" "ask"
check "pr-parent-key guard allows one key" "$(inpk 'gh pr edit 1 --body "closes DEV-100"')" ""
git -C "$PKREPO" checkout -q -b feat/DEV-7
check "pr-parent-key guard counts the branch key" "$(inpk 'gh pr edit 1 --body "closes DEV-100"' | jq -r '.hookSpecificOutput.permissionDecision // ""')" "ask"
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

echo "== module generator and skill linking"
MREPO="$WORK/mrepo"; mkdir -p "$MREPO/.agents/skills/alpha"; cd "$MREPO" || exit 1
git init -q -b main; echo '{"dependencies":{"zod":"4"}}' > package.json
export CLAUDE_PROJECT_DIR="$MREPO"
python3 "$ROOT/bin/leo-install.py" install module-generator | grep -q "CREATE scripts/gen-module.ts" && ok || bad "install should create scripts/gen-module.ts"
[[ -f "$MREPO/scripts/gen-module/templates.ts" && -f "$MREPO/scripts/gen-module/__tests__/derive-names.test.ts" ]] && ok || bad "install should copy the generator tree and its tests"
python3 "$ROOT/bin/leo-install.py" install module-generator | grep -q "SKIP (exists)" && ok || bad "second generator install must skip"
ESREPO="$WORK/esrepo"; mkdir -p "$ESREPO"; git -C "$ESREPO" init -q -b main; echo '{}' > "$ESREPO/package.json"
CLAUDE_PROJECT_DIR="$ESREPO" python3 "$ROOT/bin/leo-install.py" install es-module-generator >/dev/null
[[ -f "$ESREPO/scripts/gen-es-module.ts" && -f "$ESREPO/scripts/gen-module/derive-names.ts" ]] && ok || bad "es-module-generator should install its required module-generator"
bash "$ROOT/bin/leo-link-team-skills.sh" >/dev/null 2>&1
[[ -L "$MREPO/.claude/skills/alpha" ]] && ok || bad "link-team-skills should symlink .agents/skills/alpha"
mkdir -p "$MREPO/.agents/plugins/leo/skills/leo-beta"
bash "$ROOT/bin/leo-link-team-skills.sh" >/dev/null 2>&1
[[ -L "$MREPO/.claude/skills/leo-beta" && -d "$MREPO/.claude/skills/leo-beta" ]] && ok || bad "link-team-skills should link vendored plugin skills"
cd "$ROOT" || exit 1

echo "== add-rule"
ARPLUGIN="$WORK/arplugin"; ARREPO="$WORK/arrepo"
mkdir -p "$ARPLUGIN/.claude-plugin" "$ARPLUGIN/skills/leo-demo" "$ARREPO/.agents/plugins/leo/skills/leo-demo" "$ARREPO/.agents/skills/repo-only"
echo '{"name":"leo"}' > "$ARPLUGIN/.claude-plugin/plugin.json"
printf -- '---\nname: leo-demo\ndescription: Use when demo\n---\n\n## Alpha\n- **One.** first\n\n## References\nSee x.\n' > "$ARPLUGIN/skills/leo-demo/SKILL.md"
cp "$ARPLUGIN/skills/leo-demo/SKILL.md" "$ARREPO/.agents/plugins/leo/skills/leo-demo/SKILL.md"
sed 's/leo-demo/repo-only/' "$ARPLUGIN/skills/leo-demo/SKILL.md" > "$ARREPO/.agents/skills/repo-only/SKILL.md"
git -C "$ARREPO" init -q -b main
addrule() { env -u CLAUDE_PLUGIN_ROOT -u LEO_PLUGIN_DIR python3 "$ROOT/bin/leo-add-rule.py" "$@" 2>&1; }
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" --dry-run | grep -q "WOULD ADD" && ok || bad "dry-run should report WOULD ADD"
grep -q Two "$ARPLUGIN/skills/leo-demo/SKILL.md" && bad "dry-run must not write" || ok
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "ADDED \[repo\]" && ok || bad "add-rule should edit the vendored mirror"
check "plugin and mirror stay identical" "$(cmp -s "$ARPLUGIN/skills/leo-demo/SKILL.md" "$ARREPO/.agents/plugins/leo/skills/leo-demo/SKILL.md" && echo same)" "same"
check "bullet lands under its section" "$(sed -n 7,8p "$ARPLUGIN/skills/leo-demo/SKILL.md" | tr '\n' '|')" "- **One.** first|- **Two.** second|"
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "already present" && ok || bad "re-run must be a no-op"
addrule leo-demo Missing "x" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "Sections: Alpha, References" && ok || bad "unknown section should list sections"
addrule leo-demo References "x" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "bullet list" && ok || bad "non-list section must be refused"
addrule leo-demo Alpha "**Three.** third" --plugin "$ARPLUGIN" --repo "$ARREPO" --plugin-only | grep -q "\[repo\]" && bad "--plugin-only must not touch the repo" || ok
mkdir -p "$ARREPO/.agents/plugins/leo/bin"; cp "$ROOT/bin/leo-add-rule.py" "$ARREPO/.agents/plugins/leo/bin/leo-add-rule.py"
(cd "$ARREPO" && env -u CLAUDE_PLUGIN_ROOT -u LEO_PLUGIN_DIR python3 .agents/plugins/leo/bin/leo-add-rule.py leo-demo Alpha "**Four.** fourth" --repo "$ARREPO" 2>&1 | grep -q "plugin source not found") && ok || bad "a vendored script without a plugin source should fail clearly"
(cd "$ARREPO" && env -u CLAUDE_PLUGIN_ROOT LEO_PLUGIN_DIR="$ARPLUGIN" python3 .agents/plugins/leo/bin/leo-add-rule.py leo-demo Alpha "**Four.** fourth" --repo "$ARREPO" 2>&1 | grep -q "ADDED \[plugin\]") && ok || bad "a vendored script should reach the plugin through LEO_PLUGIN_DIR"
addrule repo-only Alpha "**Five.** fifth" --repo "$ARREPO" | grep -q "ADDED \[repo\].*skills/repo-only" && ok || bad "a non-leo skill should edit only the repo skill"
addrule repo-only Alpha "**Six.** sixth" --repo "$ARREPO" | grep -q "\[plugin\]" && bad "a non-leo skill must not touch the plugin" || ok
git -C "$ARREPO" status --porcelain | grep -q '^A ' && bad "add-rule must not stage" || ok

echo "== skills, agent and rules moved from ~/.claude"
# bare /name references that are not a plugin skill or a known path/CLI token
for file in "${LEO_SKILL_FILES[@]}" "$PX"/skills/leo-*/SKILL.md "$CM"/skills/leo-*/SKILL.md; do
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
grep -qE '/Users/|~/\.claude/scripts' "${LEO_SKILL_FILES[@]}" "$PX"/skills/leo-*/SKILL.md "$CM"/skills/leo-*/SKILL.md && bad "skill bodies must not carry personal paths" || ok
grep -rqiE 'plannix|leo-px-' "$ROOT/skills" "$ROOT/agents" "$ROOT/hooks" "$ROOT/rules" && bad "the generic leo plugin must not mention Plannix or its px skills" || ok
jq -e 'has("extraKnownMarketplaces")' "$ROOT/settings/leo-settings.template.json" >/dev/null && bad "settings template must not carry extraKnownMarketplaces" || ok
jq -e 'has("env") or has("hooks") or has("pluginConfigs") or (.permissions | has("allow") or has("deny"))' "$ROOT/settings/leo-settings.template.json" >/dev/null && bad "settings template must hold only portable keys" || ok

echo "== settings installer"
SHOME="$WORK/home"; STARGET="$WORK/settings-target/settings.json"; mkdir -p "$SHOME/.claude" "$(dirname "$STARGET")"
printf '{"permissions":{"allow":["Bash(ls:*)"],"defaultMode":"default"},"env":{"K":"v"},"model":"opus","extra":[1,2]}\n' > "$STARGET"
printf '{"permissions":{"defaultMode":"default"},"keep":"home"}\n' > "$SHOME/.claude/settings.json"
HOME_SUM="$(cksum < "$SHOME/.claude/settings.json")"
inst() { HOME="$SHOME" python3 "$ROOT/bin/leo-install-settings.py" --target "$STARGET" "$@"; }
baks() { ls "$(dirname "$STARGET")" | grep -c 'settings.json.bak-'; }
cp "$STARGET" "$WORK/settings-before.json"
inst --dry-run | grep -q "CHANGE permissions.defaultMode" && ok || bad "dry-run should print a key-level diff"
cmp -s "$STARGET" "$WORK/settings-before.json" && ok || bad "dry-run must not write"
check "dry-run creates no backup" "$(baks)" "0"
inst >/dev/null
check "install sets the nested leaf" "$(jq -r '.permissions.defaultMode' "$STARGET")" "auto"
check "install keeps the permissions sibling" "$(jq -c '.permissions.allow' "$STARGET")" '["Bash(ls:*)"]'
check "install keeps unrelated keys" "$(jq -c '[.env.K, .extra]' "$STARGET")" '["v",[1,2]]'
check "install overwrites a template key" "$(jq -r '.model' "$STARGET")" "sonnet"
check "install keeps booleans typed" "$(jq -r '.verbose | type' "$STARGET")" "boolean"
check "install backs up once" "$(baks)" "1"
cmp -s "$WORK/settings-before.json" "$(ls "$(dirname "$STARGET")"/settings.json.bak-* | head -1)" && ok || bad "backup should hold the original bytes"
cp "$STARGET" "$WORK/settings-after.json"
inst | grep -q "no changes" && ok || bad "second run should report no changes"
cmp -s "$STARGET" "$WORK/settings-after.json" && ok || bad "second run must not rewrite the file"
check "second run creates no backup" "$(baks)" "1"
printf '{not json' > "$STARGET"; cp "$STARGET" "$WORK/settings-bad.json"
inst >/dev/null 2>&1; check "bad JSON is refused with a nonzero exit" "$([[ $? -ne 0 ]] && echo refused)" "refused"
cmp -s "$STARGET" "$WORK/settings-bad.json" && ok || bad "bad JSON must leave the file untouched"
printf '{"permissions":"strict"}\n' > "$STARGET"; cp "$STARGET" "$WORK/settings-shape.json"
inst >/dev/null 2>&1; check "a non-object parent is refused" "$([[ $? -ne 0 ]] && echo refused)" "refused"
cmp -s "$STARGET" "$WORK/settings-shape.json" && ok || bad "a refused merge must leave the file untouched"
rm -f "$STARGET"; inst >/dev/null
check "a missing target is created from the template" "$(jq -S -c . "$STARGET")" "$(jq -S -c . "$ROOT/settings/leo-settings.template.json")"
check "the HOME settings stay untouched" "$(cksum < "$SHOME/.claude/settings.json")" "$HOME_SUM"
SLDIR="$WORK/symlink"; mkdir -p "$SLDIR/real"; printf '{"model":"opus"}\n' > "$SLDIR/real/settings.json"; ln -s "$SLDIR/real/settings.json" "$SLDIR/settings.json"
HOME="$SHOME" python3 "$ROOT/bin/leo-install-settings.py" --target "$SLDIR/settings.json" >/dev/null
[[ -L "$SLDIR/settings.json" ]] && ok || bad "a symlinked target must stay a symlink"
check "the symlink points at the updated file" "$(jq -r '.model' "$SLDIR/real/settings.json")" "sonnet"
[[ "$(ls "$SLDIR/real" | grep -c 'settings.json.bak-')" == "1" ]] && ok || bad "the backup should sit beside the real file"
NSHOME="$WORK/nohome"; mkdir -p "$NSHOME/.claude"; printf '{"model":"opus"}\n' > "$NSHOME/.claude/settings.json"
HOME="$NSHOME" python3 "$ROOT/bin/leo-install-settings.py" >/dev/null
check "no --target edits the HOME settings" "$(jq -r '.model' "$NSHOME/.claude/settings.json")" "sonnet"
check "no --target leaves the other HOME untouched" "$(cksum < "$SHOME/.claude/settings.json")" "$HOME_SUM"
check "the temp-file leftovers are gone" "$(ls -A "$(dirname "$STARGET")" | grep -c '\.tmp$')" "0"

echo "== rule to enforcer map"
python3 "$SRC/scripts/leo-enforcement-map.py" --check >"$WORK/map.out" 2>&1 || bad "docs/enforcement.md is stale or a rule has no entry: $(head -3 "$WORK/map.out" | tr '\n' ' ')"
ok

echo "== grit rules"
if [[ -n "$BIOME" && -x "$BIOME" ]]; then
  bash "$ROOT/biome-plugins/test.sh" "$BIOME" >"$WORK/grit.log" 2>&1 && ok || { bad "grit rules"; tail -20 "$WORK/grit.log"; }
else
  echo "(skipped: pass a biome binary as \$1 or BIOME=...)"
fi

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

echo "== docs list every skill"
for skilldir in "${LEO_SKILL_DIRS[@]}" "$PX"/skills/*/ "$CM"/skills/*/; do
  skillname="$(basename "$skilldir")"
  cat "$SRC/docs/skills.md" "$SRC/docs/layout.md" | grep -q "$skillname" && ok || bad "docs/skills.md does not mention skill $skillname"
done

echo "== one home per core rule"
check "plan-before-code small-change text lives only in the core, not in skills" "$(grep -rl 'at most 3 files' "$ROOT"/skills | wc -l | tr -d ' ')" "0"
check "core does not tell every session to load three skills" "$(grep -c 'Load skills `leo-engineering-principles`' "$ROOT/rules/leo-core.md" | tr -d ' ')" "0"
check "coder agents do not restate the spec-run rule (it lives in leo-coder-workflow)" "$(grep -l 'at most 2 workers' "$ROOT"/agents/leo-*-coder.md | wc -l | tr -d ' ')" "0"
check "no skill says coders never run Playwright" "$(grep -rli 'coders never run' "$ROOT"/skills "$SRC/docs/skills.md" | wc -l | tr -d ' ')" "0"

echo "== size budgets"
check "always-loaded core stays under 2.4 KB" "$([[ $(wc -c < "$ROOT/rules/leo-core.md") -le 2400 ]] && echo ok || echo big)" "ok"
check "every skill description stays under 300 characters" "$(for f in "${LEO_SKILL_FILES[@]}" "$PX"/skills/*/SKILL.md "$CM"/skills/*/SKILL.md; do sed -n 3p "$f" | awk -v n="$(basename "$(dirname "$f")")" 'length($0) > 313 {print n}'; done | tr '\n' ' ')" ""
check "every leo SKILL.md stays under 9.5 KB" "$(for f in "${LEO_SKILL_FILES[@]}"; do [[ $(wc -c < "$f") -gt 9728 ]] && basename "$(dirname "$f")"; done | tr '\n' ' ')" ""

echo "== references resolve"
for file in "${LEO_SKILL_FILES[@]}" "$PX"/skills/*/SKILL.md "$CM"/skills/*/SKILL.md; do
  dir="$(dirname "$file")"
  while read -r ref; do
    [[ -f "$dir/$ref" ]] || bad "$(basename "$dir"): points at $ref, which does not exist in the skill"
  done < <(grep -vE 'in `leo-|→' "$file" | grep -o 'references/[A-Za-z0-9_./-]*\.md' | sort -u)
done
ok

echo "== generic skills name concepts, not products"
check "no product name outside an example, a file named for it, or a tool-scoped skill" "$(python3 - "$ROOT" <<'PY'
import os, re, sys
root = sys.argv[1]
products = ["Linear", "Sentry", "CloudWatch", "Slack", "Mixpanel", "Intercom", "Vercel", "Airtable", "Belfort", "Helix", "Bruno", "PostHog", "Better Auth", "Plannix", "Deciso", "fe-common", "px-ui-decision"]
pattern = re.compile(r"\b(" + "|".join(products) + r")\b")
exempt = ("leo-create-linear-issue", "leo-vocabulary", "leo-component-library-extraction", "leo-full-wipe-stage")
hits = []
for base in ("skills", "agents", "rules"):
    for dirpath, _, files in os.walk(os.path.join(root, base)):
        for name in files:
            path = os.path.join(dirpath, name)
            if not name.endswith(".md") or any("/" + e + "/" in path for e in exempt):
                continue
            for number, line in enumerate(open(path), 1):
                marker = re.search(r"e\.g\.|for example|such as", line, re.I)
                for match in pattern.finditer(line):
                    if marker and marker.start() < match.start():
                        continue
                    if match.group(1).lower().replace(" ", "-") not in path.lower():
                        hits.append("%s:%d:%s" % (os.path.relpath(path, root), number, match.group(1)))
print("\n".join(hits[:20]))
PY
)" ""

echo "== skill folders"
for file in "${LEO_SKILL_FILES[@]}"; do
  group="$(dirname "$(dirname "$file")")"
  rel="./${group#"$ROOT"/}/"
  jq -e --arg p "$rel" '.skills | index($p)' "$ROOT/.claude-plugin/plugin.json" >/dev/null || bad "plugin.json does not list $rel (holds $(basename "$(dirname "$file")"))"
done
while read -r listed; do
  [[ -d "$ROOT/${listed#./}" ]] || bad "plugin.json lists $listed, which does not exist"
done < <(jq -r '.skills[]' "$ROOT/.claude-plugin/plugin.json")
check "no skill sits directly under skills/" "$(ls "$ROOT"/skills/SKILL.md "$ROOT"/skills/*/SKILL.md 2>/dev/null | wc -l | tr -d ' ')" "0"
ok

echo "== vocabulary"
check "no reference to the old concept-map path" "$(grep -rl 'repo-concepts' "$SRC/plugins" "$SRC/docs" "$SRC/README.md" | wc -l | tr -d ' ')" "0"
check "vocabulary skill states the undefined-key protocol" "$(grep -c 'A key is undefined' "$(sk leo-vocabulary)/SKILL.md" | tr -d ' ')" "1"
CONCEPT_KEYS="$(awk -F'|' 'NF>=5 && $3 ~ /`/ {print $3}' "$(sk leo-vocabulary)/references/concepts.md" | grep -o '`[A-Z][A-Za-z0-9 -]*`' | tr -d '`' | sort -u)"
while read -r key; do
  grep -qxF "$key" <<<"$CONCEPT_KEYS" || bad "plannix-keys.md defines '$key', which is not in the concept table"
done < <(grep -o '^- \*\*[^:]*:' "$PX/skills/leo-working-with-plannix/references/plannix-keys.md" | sed 's/^- \*\*//; s/:$//')
ok
while read -r file; do
  skill="$(basename "$(dirname "$file")")"
  while read -r key; do
    grep -qxF "$key" <<<"$CONCEPT_KEYS" || bad "$skill: cites key '$key' that is not in the concept table"
  done < <(grep '^Keys: ' "$file" | sed 's/ One undefined.*//; s/([^)]*)//g' | grep -o '`[A-Z][A-Za-z0-9 -]*`' | tr -d '`')
done < <(printf '%s\n' "${LEO_SKILL_FILES[@]}" $(find "$ROOT/skills" -path '*/references/*.md' | sort))
ok

echo; echo "passed: $PASS  failed: $FAIL"
[[ $FAIL -eq 0 ]]
