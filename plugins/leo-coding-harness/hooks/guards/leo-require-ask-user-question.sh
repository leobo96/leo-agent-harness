#!/usr/bin/env bash
. "$(dirname "$0")/../leo-lib.sh"; leo_skip_vendored_dup "$0"
# Stop hook: when the turn ends on a question/choice for Leo and AskUserQuestion was not used, block once and make Claude re-ask through AskUserQuestion.
input=$(cat)

[ "$(jq -r '.stop_hook_active // false' <<<"$input")" = "true" ] && exit 0

transcript=$(jq -r '.transcript_path // empty' <<<"$input")
[ -n "$transcript" ] && [ -f "$transcript" ] || exit 0

verdict=$(jq -rs '
  def is_real_user: .type == "user" and (
    (.message.content | type) == "string"
    or ((.message.content | type) == "array" and any(.message.content[]; .type == "text"))
  );
  . as $all
  | ($all | to_entries | map(select(.value | is_real_user)) | last | .key // -1) as $start
  | ($all[($start + 1):] | map(select(.type == "assistant"))) as $turn
  | if ($turn | length) == 0 then "ok"
    elif ($turn | last | any(.message.content[]?; .type == "tool_use" and .name == "AskUserQuestion")) then "ok"
    else
      ($turn | last | [.message.content[]? | select(.type == "text") | .text] | join("\n")) as $text
      | ($text | split("\n") | map(select(test("\\S"))) | .[-12:]
          | map(gsub("[\\s*_`\"'"'"')]+$"; ""))
          | any(.[]; endswith("?"))) as $asks
      | if $asks then "ask" else "ok" end
    end
' "$transcript" 2>/dev/null)

[ "$verdict" = "ask" ] || exit 0

jq -n '{
  decision: "block",
  reason: "Leo'"'"'s rule: every decision that needs his answer goes through the AskUserQuestion tool with 2-4 options (recommended first), never a prose question. Your last message ended on a question without calling it. Call AskUserQuestion now with that question and its options; do not repeat the earlier text. If it was rhetorical or purely informational, reply with one short line saying so and stop."
}'
