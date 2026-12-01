---
name: leo-px-comms
description: Use when drafting a message Leo will post in a team channel, sending anything to Slack, or writing or reviewing transactional email copy that contains a sequence introduced by a colon. Covers the thread-title format, confirming tags before sending, and bullets in emails.
---

# Team messages and email copy

## Slack and channel drafts
- **No introductory line** such as "Ciao X! Ti scrivo per...".
- **Open with a thread title** as if it were the thread's subject: `🧵 <topic> e <request> @person`, then exactly one blank line, then the body. Never two blank lines. Example: `🧵 Regala Roadmap e link cal.com @Federico`.
- **Write for the whole channel**, not to one person: the person is only tagged in the title, and the body never addresses them directly ("mi serve da te", "ti torna?").
- **No closing pleasantry or question** ("Ti torna? Grazie!"). Write in the issue or copy language (Italian for Plannix).

## Before sending anything with a tag
- Never send a message that contains an @mention without Leo's explicit confirmation of the final text and who is tagged. Create a draft (`slack_send_message_draft`) or show the text, then wait for the go.
- "Send in <channel>" is not confirmation of the tags. Resolve who to tag from the topic (the person being asked a question), put the draft in front of Leo with AskUserQuestion, and send only after the yes. A sent tag notifies people and cannot be edited by you.
- A message with no tag still gets a draft first when Leo has not seen the text.

## Email copy
- When an email sentence ends with a colon and announces a sequence (for example «Una volta fatta la scelta, ecco che cosa accadrà:»), the items that follow are a bullet list, not separate paragraphs; text and order stay as approved.
- When writing or reviewing email copy, check the sibling emails of the same series for the same pattern, and keep the PRD appendix in sync when the list shape changes.
