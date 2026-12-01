# sourced by tests/run.sh; uses its helpers and variables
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
