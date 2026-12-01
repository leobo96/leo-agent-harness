#!/usr/bin/env bash
# Asks before destructive aws verbs and Stripe live-mode/write calls (settings allow aws:* and stripe:* wholesale).
cmd=$(jq -r '.tool_input.command // empty')
sq="'"
flag="( +--[a-z-]+([ =](\"[^\"]*\"|${sq}[^${sq}]*${sq}|[^ ]+))?)*" # flags may be boolean or take a value
start='(^|[;&|] *)'
reason=""
if printf '%s' "$cmd" | grep -Eq "${start}aws${flag} +[a-z0-9-]+${flag} +(delete-[a-z-]+|terminate-[a-z-]+|remove-[a-z-]+|purge-[a-z-]+|put-item|update-item|batch-write-item|empty-[a-z-]+|deregister-[a-z-]+)"; then
  reason="[leo] Destructive/write aws call: confirm account and region (aws sts get-caller-identity) first."
elif printf '%s' "$cmd" | grep -Eq "${start}aws${flag} +s3${flag} +(rm|rb|mv)( |$)|${start}aws .*s3 +sync .*--delete"; then
  reason="[leo] Destructive aws s3 call: confirm bucket, account and region first."
elif printf '%s' "$cmd" | grep -Eq "${start}stripe( |$)" && printf '%s' "$cmd" | grep -Eq -- '--live|( |^)(post|delete) +/|stripe +[a-z_]+ +(create|update|delete|cancel|del)( |$)'; then
  reason="[leo] Stripe write or live-mode call: confirm test vs live and the target account."
fi
[ -z "$reason" ] && exit 0
jq -nc --arg r "$reason" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: $r}}'
exit 0
