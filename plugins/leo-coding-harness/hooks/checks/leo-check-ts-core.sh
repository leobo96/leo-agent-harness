#!/usr/bin/env bash
. "$(dirname "$0")/../leo-lib.sh"; leo_skip_vendored_dup "$0"
# PostToolUse hook: grep-level checks for TS-core preferences on the edited file.
# Heuristic and best-effort; Biome is the proper home for the casts/naming rules.

FILE=$(jq -r '.tool_input.file_path // .tool_response.filePath // empty' 2>/dev/null)
case "$FILE" in
  *.d.ts) exit 0 ;;
  *.ts|*.tsx) ;;
  *) exit 0 ;;
esac
[[ -f "$FILE" ]] || exit 0

ISSUES=""
add() { ISSUES+="- $1"$'\n'; }

if grep -nE '//.*\b(previously|formerly|used to|no longer|migration step)\b' "$FILE" >/dev/null; then
  add "History in a comment (previously/formerly/used to/no longer). Describe current behavior only."
fi

if awk '/^[[:space:]]*\/\// { run++; if (run >= 3) found=1; next } { run=0 } END { exit !found }' "$FILE"; then
  add "Comment longer than 2 lines. Trim it, or move the prose to a doc and leave a one-line pointer."
fi

if grep -vE '^[[:space:]]*(import|export|//|\*)' "$FILE" \
  | grep -vE '^[[:space:]]*[A-Za-z_$]+ as [A-Za-z_$]+,?$' \
  | grep -qE '\bas (unknown|never|any)\b|[])A-Za-z0-9_] as [A-Z][A-Za-z0-9_<>]*'; then
  add "Possible 'as' cast. Ask before casting; prefer safeParse, a discriminated union, or fixing the upstream type."
fi

if grep -qE '\?\?[[:space:]]*undefined\b|[A-Za-z_]\w*:[[:space:]]*undefined[[:space:]]*[,}]' "$FILE"; then
  add "Assigning undefined. Omit the key with a conditional spread: ...(x != null && { key: x })."
fi

if grep -qE '\b(const|let)[[:space:]]+[A-Za-z][[:space:]]*[=:]|(^|[^A-Za-z0-9_$.])[A-Za-z][[:space:]]*=>|\([[:space:]]*[A-Za-z][[:space:]]*\)[[:space:]]*=>|\.(map|filter|find|some|every|flatMap|forEach)\([[:space:]]*[A-Za-z][[:space:]]*[,)]' "$FILE"; then
  add "Single-letter variable name. Name the element for what it is (reduce accumulator: acc)."
fi

if grep -qE 'toLocale(Date|Time)?String\(' "$FILE"; then
  add "toLocale*String(). Format dates with date-fns format()."
fi

IS_TEST=0
case "$FILE" in *.test.ts|*.test.tsx|*.spec.ts|*.spec.tsx) IS_TEST=1 ;; esac

if [[ "$FILE" == *.tsx ]]; then
  if grep -qE '\bform\.(watch\(|formState\b)' "$FILE"; then
    add "form.watch()/formState under the React compiler. Use useWatch/useFormState."
  fi
  if grep -qE 'disabled=\{[^}]*!\s*([A-Za-z_]+\.)*isValid' "$FILE"; then
    add "Submit gated on isValid. Never disable submit on validity; show errors on submit."
  fi
fi

if [[ "$IS_TEST" == 1 ]]; then
  if grep -qE '\.(isVisible|isChecked|isEnabled)\(\)\.catch\(\s*\(\)\s*=>' "$FILE"; then
    add "Silent-pass guard (.catch(() => false)). Assert the state; don't swallow failures."
  fi
else
  if grep -qE 'ScanCommand|\.scan\(' "$FILE"; then
    add "DynamoDB scan. Use a keyed Query or GetItem."
  fi
  if grep -qE 'console\.warn\(' "$FILE"; then
    add "console.warn in app code. Use the logger."
  fi
  if [[ "$FILE" == *.tsx && "$FILE" != *.stories.tsx ]]; then
    if grep -qE '\buse(Callback|Memo)\(' "$FILE"; then
      add "useCallback/useMemo. No memoization without a reason (the React compiler memoizes)."
    fi
    if [[ "$FILE" != */primitives/* && "$FILE" != */components/ui/* && "$FILE" != *fe-common* && "$FILE" != *shadcn* ]] && grep -qE '<(input|select|table)([[:space:]>/]|$)' "$FILE"; then
      add "Raw <input>/<select>/<table>. Use the shared form and Table primitives."
    fi
  fi
  case "$FILE" in */modules/*.ts|*/modules/*.tsx)
    if grep -qE "from[[:space:]]+[\"']next/(router|navigation)[\"']" "$FILE"; then
      add "next/router or next/navigation inside a module. Take navigation through props from the page."
    fi ;;
  esac
  case "$FILE" in
    */core/*|*-services/*|*/functions/*) ;;
    */api/*|*/commands/*)
      case "$(basename "$FILE")" in submit-*.ts|submit-*.tsx|*command*.ts|*command*.tsx)
        if grep -vE 'JSON\.parse' "$FILE" | grep -qE '\.parse\('; then
          add "Client-side .parse() in a command file. Send the typed payload as-is; the server validates."
        fi ;;
      esac ;;
  esac
  case "$FILE" in *[Rr]epo*.ts)
    if grep -qE '\b(safeGetById|safe_get)\(' "$FILE"; then
      add "Legacy repo method (safeGetById/safe_get). The surface is find/list/save."
    fi ;;
  esac
fi

case "$FILE" in *.stories.tsx)
  if grep -qE '^  title:' "$FILE"; then
    add "title: in story meta. Let Storybook derive the title from the file path."
  fi ;;
esac

case "$FILE" in */__test__/*) add "Test folder is __tests__/, never __test__/." ;; esac

[[ -z "$ISSUES" ]] && exit 0
jq -n --arg file "$FILE" --arg issues "$ISSUES" \
  '{hookSpecificOutput:{hookEventName:"PostToolUse",additionalContext:("[leo] TS style issues in " + $file + ":\n" + $issues + "Fix these before proceeding.")}}'
