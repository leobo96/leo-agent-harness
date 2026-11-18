#!/usr/bin/env bash
# Blocks the two test invocations that hang or misbehave on this machine: watch-mode `pnpm test-ct`, and local Playwright with more than one worker.
cmd=$(jq -r '.tool_input.command // empty')
if printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)pnpm( +-C +[^ ]+)?( +run)? +test-ct( |$|;|&|\|)'; then
  echo "[leo] Blocked: 'pnpm test-ct' is watch mode and never exits. Run a one-shot command instead (vitest run --project=<name> <file>, or test-ct:ci); only repos that still have browser-mode CT define these scripts." >&2
  exit 2
fi
# Worker limit disabled by Leo (multi-worker Playwright is allowed; set workers via E2E_WORKERS).
# playwright_direct='playwright +test( |$)'
# playwright_script='(^|[;&|] *)pnpm( +-C +[^ ]+)?( +run)? +e2e:(ui|live|tracking)[a-z:-]*( |$|;|&|\|)'
# if printf '%s' "$cmd" | grep -Eq "$playwright_direct|$playwright_script"; then
#   if printf '%s' "$cmd" | grep -Eq -- '(--workers[ =]([2-9]|[1-9][0-9]+|[0-9]+%)|(^| )-j[ =]?([2-9]|[1-9][0-9]+))'; then
#     echo "[leo] Blocked: local Playwright must run with --workers=1 (multi-worker breaks this machine)." >&2
#     exit 2
#   fi
#   if ! printf '%s' "$cmd" | grep -Eq -- '--workers[ =]1( |$|;|&|\|)'; then
#     echo "[leo] Blocked: add --workers=1 to local Playwright runs (the config defaults to 2)." >&2
#     exit 2
#   fi
# fi
exit 0
