#!/usr/bin/env bash
# Plannix overlay evals: see eval-overlay.sh.
exec env OVERLAY=leo-plannix "$(dirname "${BASH_SOURCE[0]}")/eval-overlay.sh" "$@"
