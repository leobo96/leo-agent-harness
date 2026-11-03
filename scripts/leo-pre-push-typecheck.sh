#!/usr/bin/env bash
# PreToolUse hook on Bash: blocks git push if there are type errors.
# Only runs when the Bash command contains "git push".

COMMAND=$(jq -r '.tool_input.command // empty' 2>/dev/null)

# Only intercept git push commands
echo "$COMMAND" | grep -q "git push" || exit 0

# Branch deletions / prunes push no code — nothing to type-check.
echo "$COMMAND" | grep -qE 'push[^|]*(--delete|--prune|[[:space:]]:)' && exit 0

# Prefer the worktree the command targets; fall back to the harness project dir.
PROJECT_DIR="$(git rev-parse --show-toplevel 2>/dev/null || echo "${CLAUDE_PROJECT_DIR}")"
[ -z "$PROJECT_DIR" ] && exit 0

# Only repos that define a root `check` script (e.g. `pnpm check`) opt in.
jq -e '.scripts.check' "$PROJECT_DIR/package.json" >/dev/null 2>&1 || exit 0

# A tree that already passed needs no re-check; only trusted when tracked files match HEAD.
PASSED_FILE="$(cd "$PROJECT_DIR" && cd "$(git rev-parse --git-common-dir)" && pwd)/pre-push-typecheck-passed"
TREE="$(git -C "$PROJECT_DIR" rev-parse 'HEAD^{tree}' 2>/dev/null)"
CACHEABLE=false
if [ -n "$TREE" ] && git -C "$PROJECT_DIR" diff --quiet HEAD 2>/dev/null; then
  CACHEABLE=true
  if grep -qx "$TREE" "$PASSED_FILE" 2>/dev/null; then
    echo "✅ Type check skipped — tree $TREE already passed" >&2
    exit 0
  fi
fi

echo "🔍 [leo] Running type check before push..." >&2

# Repo-root `pnpm check` runs all packages through turbo — unchanged packages hit the cache.
CHECK_STATUS=0
CHECK_OUTPUT=$(cd "$PROJECT_DIR" && pnpm check 2>&1) || CHECK_STATUS=$?
if [ "$CHECK_STATUS" -ne 0 ]; then
  # Non-TS failures (missing install, ELIFECYCLE, turbo crash) print no `error TS`; show the output tail instead.
  ERRORS=$(printf '%s\n' "$CHECK_OUTPUT" | grep "error TS" | head -5)
  [ -z "$ERRORS" ] && ERRORS=$(printf '%s\n' "$CHECK_OUTPUT" | tail -n 5)
  # Use jq to build valid JSON — TS errors routinely contain quote chars that break a raw heredoc.
  jq -nc --arg errors "$ERRORS" '{decision:"block",reason:("[leo] `pnpm check` FAILED — fix before pushing:\n" + $errors)}'
  exit 0
fi

if [ "$CACHEABLE" = true ]; then
  { tail -n 49 "$PASSED_FILE" 2>/dev/null; echo "$TREE"; } > "$PASSED_FILE.tmp" && mv "$PASSED_FILE.tmp" "$PASSED_FILE"
fi

echo "✅ Type check passed" >&2
