#!/bin/bash
# Re-inject compressed ADHD output rules on every prompt so they stay adjacent
# to the user's message instead of thousands of tokens back at session start.
[ -f "$HOME/.claude/.i-have-adhd-always" ] || exit 0

jq -nc '{
  hookSpecificOutput: {
    hookEventName: "UserPromptSubmit",
    additionalContext: "ADHD output rules (active): first line = the action the reader can take now, not context. Numbered steps for multi-step work. No preamble (\"Let me...\", \"Great question\"), no recap of what you just did, no closer (\"Let me know if...\"). Restate where we are in a multi-step task. Concrete time estimates in real units. Cap visible lists at 5, most relevant first. Errors: state cause and fix, no \"Uh oh\". End with ONE concrete next action. Exceptions: \"explain\"/\"walk me through\" and \"what are my options\" unlock full length; destructive actions get a confirmation."
  }
}'
