#!/usr/bin/env bash
# Blocks the two test invocations that hang or misbehave on this machine: watch-mode `pnpm test-ct`, and local Playwright with more than one worker.
cmd=$(jq -r '.tool_input.command // empty')
if printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)pnpm( +-C +[^ ]+)?( +run)? +test-ct( |$|;|&|\|)'; then
  echo "[leo] Blocked: 'pnpm test-ct' is watch mode and never exits. From apps/web run: pnpm exec vitest run --project=component <file>, or use test-ct:ci." >&2
  exit 2
fi
playwright_direct='playwright +test( |$)'
playwright_script='(^|[;&|] *)pnpm( +-C +[^ ]+)?( +run)? +e2e:(ui|live|tracking)[a-z:-]*( |$|;|&|\|)'
if printf '%s' "$cmd" | grep -Eq "$playwright_direct|$playwright_script"; then
  if printf '%s' "$cmd" | grep -Eq -- '(--workers[ =]([2-9]|[1-9][0-9]+|[0-9]+%)|(^| )-j[ =]?([2-9]|[1-9][0-9]+))'; then
    echo "[leo] Blocked: local Playwright must run with --workers=1 (multi-worker breaks this machine)." >&2
    exit 2
  fi
  if ! printf '%s' "$cmd" | grep -Eq -- '--workers[ =]1( |$|;|&|\|)'; then
    echo "[leo] Blocked: add --workers=1 to local Playwright runs (the config defaults to 2)." >&2
    exit 2
  fi
fi
exit 0
