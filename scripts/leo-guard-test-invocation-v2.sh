#!/usr/bin/env bash
# v2 guard: blocks the local test/typecheck invocations that must go through `pnpm agent-check` (shared budget + semaphore).
# The command is split into simple commands by a quote-aware awk splitter (separators ; & | ( ) newline are ignored inside quotes; heredoc bodies are skipped).
# Each segment is normalised (env-var prefixes, env/time/sudo/timeout/nice, `pnpm [-C x|--filter x|-r|-w|...] [exec|run]`, `npx [--yes]`) and matched on the tool word.
# `bash|sh|zsh -c "<string>"` is re-checked recursively.
# Fail-open note: if `jq` is missing, or the input is not valid JSON, `cmd` is empty and the hook exits 0 (nothing is blocked).
cmd=$(jq -r '.tool_input.command // empty' 2>/dev/null)

# Fast path: nothing to guard unless the command mentions one of the guarded tools (keeps big heredoc writes instant).
case "$cmd" in
  *tsc* | *vitest* | *turbo* | *playwright* | *test-storybook* | *test-ct* | *e2e:*) ;;
  *) exit 0 ;;
esac

block() {
  echo "[leo] Blocked: $1. Use 'pnpm agent-check' instead (it serialises heavy runs and enforces the machine budget); see 'pnpm agent-check --help'." >&2
  exit 2
}

read -r -d '' SPLIT_AWK <<'AWK'
function flush(   t) {
  t = seg
  gsub(/^[ \t]+|[ \t]+$/, "", t)
  if (t != "") print t
  seg = ""
}
BEGIN { sq = "\047"; dq = "\042"; q = ""; np = 0; inbody = 0; seg = "" }
{
  # heredoc body: skip whole lines until the delimiter (linear, no per-char work)
  if (inbody) {
    line = $0; sub(/^\t+/, "", line)
    if (line == pend[cur]) { cur++; if (cur > np) { inbody = 0; np = 0 } }
    next
  }
  m = split($0, ch, "")
  i = 1; start = 1; cont = 0
  while (i <= m) {
    c = ch[i]
    if (q != "") {
      if (q == dq && c == "\\") { i += 2; continue }
      if (c == q) q = ""
      i++; continue
    }
    if (c == "\\") { if (i == m) cont = 1; i += 2; continue }
    if (c == sq || c == dq) { q = c; i++; continue }
    if (c == "<" && ch[i + 1] == "<" && ch[i + 2] != "<") {
      j = i + 2
      if (ch[j] == "-") j++
      while (ch[j] == " ") j++
      if (ch[j] == sq || ch[j] == dq) j++
      w = ""
      while (j <= m && ch[j] ~ /[A-Za-z0-9_.-]/) { w = w ch[j]; j++ }
      if (ch[j] == sq || ch[j] == dq) j++
      if (w != "") pend[++np] = w
      i = j; continue
    }
    if (c == ";" || c == "&" || c == "|" || c == "(" || c == ")") {
      seg = seg substr($0, start, i - start); flush(); i++; start = i; continue
    }
    i++
  }
  seg = seg substr($0, start)
  if (q != "" || cont) { seg = seg " " }
  else { flush(); if (np) { inbody = 1; cur = 1 } }
}
END { flush() }
AWK

# Value-taking vitest flags whose next token is not a file argument.
vitest_value_flag() {
  case "$1" in
    --project | --config | -c | -t | --testNamePattern | --reporter | --outputFile | --root | -r | --dir | --shard | --maxWorkers | --minWorkers | --pool | --environment | --coverage.* | --mode | --logHeapUsage | --exclude | --retry | --testTimeout | --hookTimeout | --browser.name | --browser.provider) return 0 ;;
  esac
  return 1
}

check_cmd() {
  local seg raw tool args rest tok has_file skip last inner pos
  while IFS= read -r seg || [[ -n "$seg" ]]; do
    seg="${seg:0:8192}" # bound the work per segment; the tool word and its leading args are always inside
    # normalise: drop wrappers, env assignments, pnpm/npx runner flags until stable
    while :; do
      before="$seg"
      seg="${seg#"${seg%%[![:space:]]*}"}"
      if [[ "$seg" =~ ^(env|time|sudo|exec|command|nohup|then|do|else|\{|!)[[:space:]]+(.*)$ ]]; then
        seg="${BASH_REMATCH[2]}"
      elif [[ "$seg" =~ ^[A-Za-z_][A-Za-z0-9_]*=(\"[^\"]*\"|\'[^\']*\'|[^[:space:]]*)[[:space:]]+(.*)$ ]]; then
        seg="${BASH_REMATCH[2]}"
      elif [[ "$seg" =~ ^timeout[[:space:]]+(-[^[:space:]]+[[:space:]]+([0-9.]+[smhd]?[[:space:]]+)?)*[0-9.]+[smhd]?[[:space:]]+(.*)$ ]]; then
        seg="${BASH_REMATCH[3]}"
      elif [[ "$seg" =~ ^nice[[:space:]]+(-n[[:space:]]+[0-9-]+[[:space:]]+|-[0-9]+[[:space:]]+)?(.*)$ ]]; then
        seg="${BASH_REMATCH[2]}"
      elif [[ "$seg" =~ ^pnpm([[:space:]].*)?$ ]]; then
        seg="${BASH_REMATCH[1]}"
        while :; do
          if [[ "$seg" =~ ^[[:space:]]+(-C|-F|--filter|--dir)[[:space:]=]+[^[:space:]]+(.*)$ ]]; then
            seg="${BASH_REMATCH[2]}"
          elif [[ "$seg" =~ ^[[:space:]]+--(filter|dir)=[^[:space:]]+(.*)$ ]]; then
            seg="${BASH_REMATCH[2]}"
          elif [[ "$seg" =~ ^[[:space:]]+(-r|-w|-s|--recursive|--workspace-root|--silent|--no-color|--stream|--if-present)([[:space:]].*)?$ ]]; then
            seg="${BASH_REMATCH[2]}"
          else
            break
          fi
        done
        if [[ "$seg" =~ ^[[:space:]]+(exec|run|dlx)([[:space:]]+(.*))?$ ]]; then
          seg="${BASH_REMATCH[3]}"
        fi
      elif [[ "$seg" =~ ^(npx|yarn)[[:space:]]+(.*)$ ]]; then
        seg="${BASH_REMATCH[2]}"
        while [[ "$seg" =~ ^(--yes|-y|--no-install|--no)[[:space:]]+(.*)$ ]]; do seg="${BASH_REMATCH[2]}"; done
      fi
      [[ "$seg" == "$before" ]] && break
    done
    seg="${seg#"${seg%%[![:space:]]*}"}"
    [[ -z "$seg" ]] && continue

    tool="${seg%%[[:space:]]*}"
    args="${seg#"$tool"}"
    tool="${tool##*/}"
    # quoted strings collapse to a single placeholder token
    args=$(printf '%s' "$args" | sed -E "s/\"[^\"]*\"/Q/g; s/'[^']*'/Q/g")

    case "$tool" in
      agent-check) continue ;;
      bash | sh | zsh)
        if [[ "$args" =~ ^[[:space:]]*-[a-z]*c[[:space:]]+(.*)$ ]]; then
          inner="${seg#*-*c }"
          inner="${inner#"${inner%%[![:space:]]*}"}"
          if [[ "$inner" =~ ^\"(.*)\"[[:space:]]*$ ]] || [[ "$inner" =~ ^\'(.*)\'[[:space:]]*$ ]]; then
            inner="${BASH_REMATCH[1]}"
          fi
          check_cmd "$inner"
        fi
        ;;
      tsc)
        [[ "$args" =~ (^|[[:space:]])(--version|-v)([[:space:]]|$) ]] || block "bare 'tsc' typechecks the whole project"
        ;;
      vitest)
        if [[ "$args" =~ ^[[:space:]]*related([[:space:]]|$) ]]; then
          :
        elif [[ "$args" =~ ^[[:space:]]*run([[:space:]]|$) ]]; then
          rest="${args#*run}"
          has_file=0
          skip=0
          for tok in $rest; do
            if ((skip)); then
              skip=0
              continue
            fi
            if [[ "$tok" == -* ]]; then
              [[ "$tok" != *=* ]] && vitest_value_flag "$tok" && skip=1
              continue
            fi
            has_file=1
          done
          ((has_file)) || block "'vitest run' without file arguments runs the whole suite"
        else
          block "'vitest' without 'run <file>' or 'related --run' starts watch mode / the whole suite"
        fi
        ;;
      turbo)
        skip=0
        for tok in $args; do
          if ((skip)); then
            skip=0
            continue
          fi
          if [[ "$tok" == -* ]]; then
            case "$tok" in
              *=*) ;;
              --filter | -F | --concurrency | --cwd | --env-mode | --output-logs | --log-order | --cache-dir | --graph | --summarize) skip=1 ;;
            esac
            continue
          fi
          case "$tok" in
            check | test) block "'turbo run check|test' must be prefixed by agent-check" ;;
            e2e:ui* | e2e:live* | e2e:tracking*) block "local Playwright scripts must run through agent-check (use 'pnpm e2e:ci' for specs)" ;;
          esac
        done
        ;;
      playwright)
        [[ "$args" =~ ^[[:space:]]*test([[:space:]]|$) ]] && block "local 'playwright test' must run through agent-check (use 'pnpm e2e:ci' for specs)"
        ;;
      test-storybook)
        block "'test-storybook' must run as 'test-storybook:ci'"
        ;;
      test-ct)
        block "'test-ct' is watch mode and never exits (use 'test-ct:ci')"
        ;;
      e2e:ui* | e2e:live* | e2e:tracking*)
        block "local Playwright scripts must run through agent-check (use 'pnpm e2e:ci' for specs)"
        ;;
    esac
  done < <(printf '%s' "$1" | awk "$SPLIT_AWK")
}

check_cmd "$cmd"
exit 0
