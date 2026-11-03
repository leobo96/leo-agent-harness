#!/usr/bin/env bash
# Regression suite: skills frontmatter, manifest, hook checks, prerequisite scan + gate, Grit rules.
# Usage: tests/run.sh [path-to-biome-binary]   (Grit step is skipped without a biome binary)
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BIOME="${1:-${BIOME:-}}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
PASS=0; FAIL=0
ok()   { PASS=$((PASS+1)); }
bad()  { FAIL=$((FAIL+1)); echo "FAIL: $1"; }
check() { if [[ "$2" == "$3" ]]; then ok; else bad "$1 (expected '$3', got '$2')"; fi; }

echo "== skills frontmatter"
for file in "$ROOT"/skills/*/SKILL.md; do
  dir="$(basename "$(dirname "$file")")"
  [[ "$(sed -n 1p "$file")" == "---" ]] || bad "$dir: missing frontmatter"
  [[ "$(sed -n 2p "$file")" == "name: $dir" ]] || bad "$dir: name does not match folder"
  sed -n 3p "$file" | grep -q '^description: Use when ' || bad "$dir: description must start 'Use when '"
done; ok

echo "== commands frontmatter"
for file in "$ROOT"/commands/*.md; do
  name="$(basename "$file")"
  [[ "$(sed -n 1p "$file")" == "---" ]] || bad "$name: missing frontmatter"
  sed -n 2p "$file" | grep -q '^description: .' || bad "$name: line 2 must be the description"
done; ok

echo "== agents frontmatter"
for file in "$ROOT"/agents/*.md; do
  name="$(basename "$file" .md)"
  [[ "$(sed -n 2p "$file")" == "name: $name" ]] || bad "$name: name does not match file"
  sed -n 3p "$file" | grep -q '^description: .' || bad "$name: line 3 must be the description"
  while read -r skill; do
    [[ -d "$ROOT/skills/$skill" ]] || bad "$name: preloads missing skill $skill"
  done < <(sed -n '/^skills:/,/^---/p' "$file" | grep '^  - ' | sed 's/^  - //')
done; ok

echo "== manifest"
jq -e . "$ROOT/prereqs/manifest.json" >/dev/null || bad "manifest.json invalid"
while read -r template; do
  [[ -d "$ROOT/$template" ]] || bad "manifest template missing: $template"
done < <(jq -r '.prereqs[].template' "$ROOT/prereqs/manifest.json")
jq -e . "$ROOT/hooks/hooks.json" >/dev/null || bad "hooks.json invalid"

echo "== style hook"
hook() { echo "{\"tool_input\":{\"file_path\":\"$1\"}}" | bash "$ROOT/scripts/leo-check-ts-core.sh" | jq -r '.hookSpecificOutput.additionalContext // ""'; }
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
session="$(python3 "$ROOT/scripts/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext')"
for id in unwrap-nullable biome-plugin-pack logger-port; do echo "$session" | grep -q "$id" && ok || bad "session scan should list $id"; done
mkdir -p .claude && echo '{"unwrap-nullable":{"ignore":true}}' > .claude/prereqs.json
python3 "$ROOT/scripts/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q unwrap-nullable && bad "ignore override must hide unwrap-nullable" || ok
rm -rf .claude
gate() { echo "{\"session_id\":\"suite-$$\",\"tool_input\":{\"file_path\":\"$REPO/src/thing.schema.ts\"}}" | python3 "$ROOT/scripts/leo-prereqs.py" gate | jq -r '.hookSpecificOutput.additionalContext // ""'; }
gate | grep -q unwrap-nullable && ok || bad "gate should fire for unwrap-nullable"
check "gate fires once per session" "$(gate)" ""
rm -rf "${TMPDIR:-/tmp}/leo-prereqs-suite-$$"
mkdir -p src/shared; printf 'export function unwrapNullable() {}\n' > src/shared/unwrap-nullable.ts; git add src/shared/unwrap-nullable.ts
python3 "$ROOT/scripts/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q unwrap-nullable && bad "installed util must count as present" || ok

echo "== installer"
IREPO="$WORK/irepo"; mkdir -p "$IREPO"; cd "$IREPO" || exit 1
git init -q -b main; echo '{}' > tsconfig.json; echo '{"dependencies":{"zod":"4"}}' > package.json
export CLAUDE_PROJECT_DIR="$IREPO"
out1="$(python3 "$ROOT/scripts/leo-install.py" install unwrap-nullable)"
echo "$out1" | grep -q "CREATE src/shared/schemas/unwrap-nullable.ts" && ok || bad "install should create unwrap-nullable.ts"
[[ -f "$IREPO/src/shared/schemas/unwrap-nullable.test.ts" ]] && ok || bad "install should create the template test"
out2="$(python3 "$ROOT/scripts/leo-install.py" install unwrap-nullable)"
echo "$out2" | grep -q "SKIP (exists)" && ok || bad "second install must skip, never overwrite"
git add tsconfig.json package.json src/shared/schemas/unwrap-nullable.ts
python3 "$ROOT/scripts/leo-prereqs.py" session | jq -r '.hookSpecificOutput.additionalContext' | grep -q "unwrap-nullable" && bad "installed util must be detected" || ok
python3 "$ROOT/scripts/leo-install.py" install glossary-module 2>&1 | grep -q "placeholder" && ok || bad "placeholder paths must be refused"

echo "== git and workflow guards"
guard() { jq -nc --arg c "$2" '{tool_input:{command:$c}}' | bash "$ROOT/scripts/$1" >/dev/null 2>&1; echo $?; }
check "blocks blanket add -A" "$(guard leo-guard-git-footguns.sh 'git add -A')" "2"
check "blocks blanket add ." "$(guard leo-guard-git-footguns.sh 'git -C /x add .')" "2"
check "blocks stash" "$(guard leo-guard-git-footguns.sh 'git stash')" "2"
check "allows explicit paths" "$(guard leo-guard-git-footguns.sh 'git add a.ts b.ts')" "0"
check "allows stash list" "$(guard leo-guard-git-footguns.sh 'git stash list')" "0"
check "blocks foreground rm -rf on a worktree" "$(guard leo-guard-worktree-rm.sh 'rm -rf /r/.claude/worktrees/x')" "2"
check "allows background rm -rf on a worktree" "$(guard leo-guard-worktree-rm.sh 'rm -rf /r/.claude/worktrees/x >/dev/null 2>&1 &')" "0"
check "allows rm -rf elsewhere" "$(guard leo-guard-worktree-rm.sh 'rm -rf /tmp/x')" "0"
echo '{"tool_input":{"file_path":"/r/pnpm-lock.yaml"}}' | bash "$ROOT/scripts/leo-guard-lockfiles.sh" | grep -q '"ask"' && ok || bad "lockfile edit should ask"
check "lockfile guard ignores other files" "$(echo '{"tool_input":{"file_path":"/r/a.ts"}}' | bash "$ROOT/scripts/leo-guard-lockfiles.sh")" ""
GREPO="$WORK/grepo"; mkdir -p "$GREPO"; git -C "$GREPO" init -q -b main; git -C "$GREPO" -c user.email=t@t -c user.name=t commit -q --allow-empty -m i
pushed() { jq -nc --arg c "$1" --arg d "$GREPO" '{tool_input:{command:$c},cwd:$d}' | bash "$ROOT/scripts/leo-report-push-sha.sh"; }
pushed "git push origin x" | grep -q "gh run list --commit" && ok || bad "a push should report the CI lookup"
check "push report ignores other commands" "$(pushed 'git status')" ""
echo '{"scripts":{}}' > "$GREPO/package.json"
check "typecheck hook skips repos without a check script" "$(jq -nc --arg c 'git push origin x' '{tool_input:{command:$c}}' | (cd "$GREPO" && bash "$ROOT/scripts/leo-pre-push-typecheck.sh" 2>&1))" ""
check "typecheck hook ignores non-push commands" "$(echo '{"tool_input":{"command":"ls"}}' | bash "$ROOT/scripts/leo-pre-push-typecheck.sh" 2>&1)" ""
jq -e '.hooks.PreToolUse and .hooks.Stop' "$ROOT/hooks/hooks.json" >/dev/null && ok || bad "hooks.json should register the guards"

echo "== module generator and skill linking"
MREPO="$WORK/mrepo"; mkdir -p "$MREPO/.agents/skills/alpha"; cd "$MREPO" || exit 1
git init -q -b main; echo '{"dependencies":{"zod":"4"}}' > package.json
export CLAUDE_PROJECT_DIR="$MREPO"
python3 "$ROOT/scripts/leo-install.py" install module-generator | grep -q "CREATE scripts/gen-module.ts" && ok || bad "install should create scripts/gen-module.ts"
[[ -f "$MREPO/scripts/gen-module/templates.ts" && -f "$MREPO/scripts/gen-module/__tests__/derive-names.test.ts" ]] && ok || bad "install should copy the generator tree and its tests"
python3 "$ROOT/scripts/leo-install.py" install module-generator | grep -q "SKIP (exists)" && ok || bad "second generator install must skip"
ESREPO="$WORK/esrepo"; mkdir -p "$ESREPO"; git -C "$ESREPO" init -q -b main; echo '{}' > "$ESREPO/package.json"
CLAUDE_PROJECT_DIR="$ESREPO" python3 "$ROOT/scripts/leo-install.py" install es-module-generator >/dev/null
[[ -f "$ESREPO/scripts/gen-es-module.ts" && -f "$ESREPO/scripts/gen-module/derive-names.ts" ]] && ok || bad "es-module-generator should install its required module-generator"
bash "$ROOT/scripts/leo-link-team-skills.sh" >/dev/null 2>&1
[[ -L "$MREPO/.claude/skills/alpha" ]] && ok || bad "link-team-skills should symlink .agents/skills/alpha"
mkdir -p "$MREPO/.agents/plugins/leo/skills/leo-beta"
bash "$ROOT/scripts/leo-link-team-skills.sh" >/dev/null 2>&1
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
addrule() { env -u CLAUDE_PLUGIN_ROOT -u LEO_PLUGIN_DIR python3 "$ROOT/scripts/leo-add-rule.py" "$@" 2>&1; }
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" --dry-run | grep -q "WOULD ADD" && ok || bad "dry-run should report WOULD ADD"
grep -q Two "$ARPLUGIN/skills/leo-demo/SKILL.md" && bad "dry-run must not write" || ok
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "ADDED \[repo\]" && ok || bad "add-rule should edit the vendored mirror"
check "plugin and mirror stay identical" "$(cmp -s "$ARPLUGIN/skills/leo-demo/SKILL.md" "$ARREPO/.agents/plugins/leo/skills/leo-demo/SKILL.md" && echo same)" "same"
check "bullet lands under its section" "$(sed -n 7,8p "$ARPLUGIN/skills/leo-demo/SKILL.md" | tr '\n' '|')" "- **One.** first|- **Two.** second|"
addrule leo-demo Alpha "**Two.** second" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "already present" && ok || bad "re-run must be a no-op"
addrule leo-demo Missing "x" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "Sections: Alpha, References" && ok || bad "unknown section should list sections"
addrule leo-demo References "x" --plugin "$ARPLUGIN" --repo "$ARREPO" | grep -q "bullet list" && ok || bad "non-list section must be refused"
addrule leo-demo Alpha "**Three.** third" --plugin "$ARPLUGIN" --repo "$ARREPO" --plugin-only | grep -q "\[repo\]" && bad "--plugin-only must not touch the repo" || ok
mkdir -p "$ARREPO/.agents/plugins/leo/scripts"; cp "$ROOT/scripts/leo-add-rule.py" "$ARREPO/.agents/plugins/leo/scripts/leo-add-rule.py"
(cd "$ARREPO" && env -u CLAUDE_PLUGIN_ROOT -u LEO_PLUGIN_DIR python3 .agents/plugins/leo/scripts/leo-add-rule.py leo-demo Alpha "**Four.** fourth" --repo "$ARREPO" 2>&1 | grep -q "plugin source not found") && ok || bad "a vendored script without a plugin source should fail clearly"
(cd "$ARREPO" && env -u CLAUDE_PLUGIN_ROOT LEO_PLUGIN_DIR="$ARPLUGIN" python3 .agents/plugins/leo/scripts/leo-add-rule.py leo-demo Alpha "**Four.** fourth" --repo "$ARREPO" 2>&1 | grep -q "ADDED \[plugin\]") && ok || bad "a vendored script should reach the plugin through LEO_PLUGIN_DIR"
addrule repo-only Alpha "**Five.** fifth" --repo "$ARREPO" | grep -q "ADDED \[repo\].*skills/repo-only" && ok || bad "a non-leo skill should edit only the repo skill"
addrule repo-only Alpha "**Six.** sixth" --repo "$ARREPO" | grep -q "\[plugin\]" && bad "a non-leo skill must not touch the plugin" || ok
git -C "$ARREPO" status --porcelain | grep -q '^A ' && bad "add-rule must not stage" || ok

echo "== grit rules"
if [[ -n "$BIOME" && -x "$BIOME" ]]; then
  bash "$ROOT/biome-plugins/test.sh" "$BIOME" >"$WORK/grit.log" 2>&1 && ok || { bad "grit rules"; tail -20 "$WORK/grit.log"; }
else
  echo "(skipped: pass a biome binary as \$1 or BIOME=...)"
fi

echo; echo "passed: $PASS  failed: $FAIL"
[[ $FAIL -eq 0 ]]
