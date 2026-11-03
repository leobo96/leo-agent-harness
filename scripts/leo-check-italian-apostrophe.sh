#!/usr/bin/env bash
# PostToolUse advisory: straight apostrophe between letters in newly written glossary/locale copy (Italian uses ’).
input=$(cat)
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
case "$file" in
  *glossary*.ts|*/locales/*.json) ;;
  *) exit 0 ;;
esac
added=$(printf '%s' "$input" | jq -r '.tool_input.new_string // .tool_input.content // empty')
printf '%s' "$added" | grep -Eq "[[:alpha:]]'[[:alpha:]]" || exit 0
jq -nc --arg f "$file" --arg m "Straight apostrophe between letters in newly written copy. Italian copy uses the curly apostrophe. Fix it if this is a copy string, ignore if it is code or a comment." '{hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: ($m + " File: " + $f)}}'
exit 0
