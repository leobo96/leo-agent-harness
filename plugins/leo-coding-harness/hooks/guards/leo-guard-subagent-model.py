#!/usr/bin/env python3
"""PreToolUse on Task/Agent: block a subagent spawned without an explicit model (it would inherit the session model); any explicit tier is allowed."""
import json
import sys

try:
    payload = json.load(sys.stdin)
except (json.JSONDecodeError, ValueError):
    sys.exit(0)

model = ((payload.get("tool_input") or {}).get("model") or "").strip()
if not model:
    sys.stderr.write(
        "[leo] Subagent spawned with no explicit model: it inherits the session model. "
        'Re-invoke with model: "sonnet" or "haiku" for routine work, or set model: "opus" explicitly when it needs it.'
    )
    sys.exit(2)
