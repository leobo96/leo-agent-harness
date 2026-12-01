---
name: leo-team-comms
description: Use when drafting a message the user will post in a team channel, sending anything to the team chat, or writing or reviewing transactional email copy that contains a sequence introduced by a colon.
---

# Team messages and email copy

Keys: `Team chat` (the tool), `Thread title format` (default `🧵 <topic> and <request> @person`), `Issue language` (language of the copy, default English). One undefined: `leo-vocabulary`.

## Channel drafts
- **No introductory line** ("Hi X! I'm writing to...").
- **Open with a thread title** in `Thread title format`, as if it were the thread's subject, then exactly one blank line, then the body. Never two blank lines.
- **Write for the whole channel**, not to one person: the person is only tagged in the title, and the body never addresses them directly.
- **No closing pleasantry or question.** Write in `Issue language`.

## Before sending anything with a tag
- Never send a message that contains an @mention without the user's explicit confirmation of the final text and who is tagged. Create a draft with the `Team chat` tool, or show the text, then wait for the go.
- "Send in <channel>" is not confirmation of the tags. Resolve who to tag from the topic (the person being asked), put the draft in front of the user with AskUserQuestion, and send only after the yes. A sent tag notifies people and cannot be edited by you.
- A message with no tag still gets a draft first when the user has not seen the text.

## Email copy
- When an email sentence ends with a colon and announces a sequence, the items that follow are a bullet list, not separate paragraphs; text and order stay as approved.
- Check the sibling emails of the same series for the same pattern, and keep the PRD appendix in sync when the list shape changes.
