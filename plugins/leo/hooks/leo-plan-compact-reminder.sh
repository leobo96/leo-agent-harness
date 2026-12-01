#!/usr/bin/env bash
# PostToolUse(ExitPlanMode): after a plan is approved, tell Claude to have the session compacted before executing.
jq -nc '{hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: "Plan just approved. Per the user'"'"'s standing rule, COMPACT THE SESSION before starting execution. Stop now, tell the user to run /compact, and only begin implementing the plan after context is compacted."}}'
exit 0
