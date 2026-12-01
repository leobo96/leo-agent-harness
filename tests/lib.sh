# Shared setup and helpers for tests/run.sh (sourced, not executed).
set -u
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT="$SRC/plugins/leo"
PX="$SRC/plugins/leo-plannix"
BIOME="${1:-${BIOME:-}}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
PASS=0; FAIL=0
sk() { find "$ROOT/skills" -mindepth 2 -maxdepth 3 -type d -name "$1" | head -1; }
LEO_SKILL_FILES=(); while IFS= read -r f; do LEO_SKILL_FILES+=("$f"); done < <(find "$ROOT/skills" -name SKILL.md | sort)
LEO_SKILL_DIRS=(); for f in "${LEO_SKILL_FILES[@]}"; do LEO_SKILL_DIRS+=("$(dirname "$f")/"); done
hp() { find "$ROOT/hooks" -name "$1" -type f | head -1; }
ok()   { PASS=$((PASS+1)); }
bad()  { FAIL=$((FAIL+1)); echo "FAIL: $1"; }
check() { if [[ "$2" == "$3" ]]; then ok; else bad "$1 (expected '$3', got '$2')"; fi; }

