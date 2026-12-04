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

# Only repos with a typecheck command opt in: Orchestrator `Typecheck command`, else a root `check` script in package.json.
. "$(dirname "$0")/../leo-lib.sh"
TYPECHECK_CMD=$(leo_typecheck_cmd "$PROJECT_DIR")
[ -n "$TYPECHECK_CMD" ] || exit 0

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

# A fresh worktree has no node_modules, so the check dies on a missing turbo; install first (a no-op when current).
if [ -f "$PROJECT_DIR/pnpm-lock.yaml" ]; then
  INSTALL_OUTPUT=$(cd "$PROJECT_DIR" && pnpm install --frozen-lockfile --prefer-offline 2>&1) || {
    jq -nc --arg out "$(printf '%s\n' "$INSTALL_OUTPUT" | tail -n 5)" '{decision:"block",reason:("[leo] `pnpm install --frozen-lockfile` FAILED — fix before pushing:\n" + $out)}'
    exit 0
  }
fi

# The repo-root check runs all packages (a turbo setup caches unchanged ones).
CHECK_STATUS=0
CHECK_OUTPUT=$(cd "$PROJECT_DIR" && eval "$TYPECHECK_CMD" 2>&1) || CHECK_STATUS=$?
if [ "$CHECK_STATUS" -ne 0 ]; then
  # Non-TS failures (missing install, ELIFECYCLE, turbo crash) print no `error TS`; show the output tail instead.
  ERRORS=$(printf '%s\n' "$CHECK_OUTPUT" | grep "error TS" | head -5)
  [ -z "$ERRORS" ] && ERRORS=$(printf '%s\n' "$CHECK_OUTPUT" | tail -n 5)
  # Use jq to build valid JSON — TS errors routinely contain quote chars that break a raw heredoc.
  jq -nc --arg errors "$ERRORS" --arg cmd "$TYPECHECK_CMD" '{decision:"block",reason:("[leo] `" + $cmd + "` FAILED — fix before pushing:\n" + $errors)}'
  exit 0
fi

if [ "$CACHEABLE" = true ]; then
  { tail -n 49 "$PASSED_FILE" 2>/dev/null; echo "$TREE"; } > "$PASSED_FILE.tmp" && mv "$PASSED_FILE.tmp" "$PASSED_FILE"
fi

echo "✅ Type check passed" >&2
