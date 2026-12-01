#!/usr/bin/env bash
# Blocks force-push or deletion of the repo's long-lived branches (Base/Integration/Release branch keys, plus main/master) and --no-verify (or commit -n) on commit/push (skips the type-check hook).
. "$(dirname "$0")/../leo-lib.sh"
input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty')
cwd=$(printf '%s' "$input" | jq -r '.cwd // empty')
git_re='git( +(-C +[^ ]+|-c +[^ ]+))*'

block() {
  echo "[leo] Blocked: $1" >&2
  exit 2
}

# Resolves what a refspec writes to: the destination of src:dst, the branch for HEAD or a bare name.
refspec_target() {
  local ref="${1#+}" dir="$2"
  [ "$ref" = "HEAD" ] && ref=$(git -C "$dir" branch --show-current 2>/dev/null)
  ref="${ref##*:}"
  printf '%s' "${ref#refs/heads/}"
}

while IFS= read -r line; do
  if printf '%s' "$line" | grep -Eq "${git_re} +(commit|push)( [^;&|]*)? --no-verify( |$)" \
    || printf '%s' "$line" | grep -Eq "${git_re} +commit( [^;&|]*)? -[a-zA-Z]*n[a-zA-Z]*( |$)"; then
    block "--no-verify (commit -n) skips the pre-push type check. Fix the failure instead."
  fi
  printf '%s' "$line" | grep -Eq "${git_re} +push( |$)" || continue

  args=" $(printf '%s' "$line" | sed -E "s/.*${git_re} +push//")"
  forced=$(printf '%s' "$args" | grep -Eq '( --force| -[a-zA-Z]*f[a-zA-Z]*( |$)| --force-if-includes|( |:)\+[^ ])' && echo y)
  deleting=$(printf '%s' "$args" | grep -Eq '( --delete| -[a-zA-Z]*d[a-zA-Z]*( |$)| :[^ ])' && echo y)
  [ -z "$forced$deleting" ] && continue

  dir=$(printf '%s' "$line" | sed -nE 's/.*git +-C +([^ ]+).*/\1/p')
  dir="${dir:-${cwd:-.}}"
  protected=$(leo_protected_branches "$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null || printf .)")

  positional=()
  skip=0
  set -f
  for tok in $args; do
    if [ $skip -eq 1 ]; then skip=0; continue; fi
    case "$tok" in
      -o|--push-option|--repo|--receive-pack|--exec) skip=1 ;;
      -*) ;;
      *) positional+=("$tok") ;;
    esac
  done
  set +f

  # First positional is the remote; with no refspec after it git pushes the current branch.
  if [ "${#positional[@]}" -le 1 ]; then
    refs=(HEAD)
  else
    refs=("${positional[@]:1}")
  fi
  for ref in "${refs[@]}"; do
    target=$(refspec_target "$ref" "$dir")
    case "$target" in
      *) printf '%s' "$target" | grep -Eqx "$protected" && block "force-push or delete of a protected branch ($target)." ;;
    esac
  done
done < <(printf '%s\n' "$cmd" | tr ';&|' '\n\n\n')
exit 0
