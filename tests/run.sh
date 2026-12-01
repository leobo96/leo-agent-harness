#!/usr/bin/env bash
# Regression suite: skills frontmatter, manifest, hook checks, prerequisite scan + gate, Grit rules.
# Usage: tests/run.sh [path-to-biome-binary]   (Grit step is skipped without a biome binary)
set -u
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SRC_DIR/lib.sh" "$@"
for case_file in "$SRC_DIR"/cases/*.sh; do
  source "$case_file"
done

echo; echo "passed: $PASS  failed: $FAIL"
[[ $FAIL -eq 0 ]]
