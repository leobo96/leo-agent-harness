# sourced by tests/run.sh; uses its helpers and variables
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
