#!/usr/bin/env bash
# Blocks watch-mode `pnpm test-ct`, which never exits.
cmd=$(jq -r '.tool_input.command // empty')
if printf '%s' "$cmd" | grep -Eq '(^|[;&|] *)pnpm( +-C +[^ ]+)?( +run)? +test-ct( |$|;|&|\|)'; then
  echo "[leo] Blocked: 'pnpm test-ct' is watch mode and never exits. Run a one-shot command instead (vitest run --project=<name> <file>, or test-ct:ci); only repos that still have browser-mode CT define these scripts." >&2
  exit 2
fi
exit 0
