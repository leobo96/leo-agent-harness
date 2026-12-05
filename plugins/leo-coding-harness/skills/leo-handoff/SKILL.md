---
name: leo-handoff
description: Use when writing a handoff note for a human teammate taking over this work: TL;DR, what is done, risks, open items with owners, how to verify and gotchas, with secrets redacted.
argument-hint: "Who is taking over, and what will they do next?"
disable-model-invocation: true
---

# Handoff note

Write a handoff note for a human teammate who will pick up the work from this conversation. They have not seen the session, so the note must stand on its own.

Open the message with one line naming the audience as you understood it ("Written for: <who>"), outside the note itself. Then deliver the note in chat, ready to paste into the team chat or a PR comment. Do not write it to a file.

## Structure

In this order:

1. **TL;DR** — two or three sentences: where things stand and the one thing they must do first.
2. **Done** — what shipped or changed, as PR numbers, commit SHAs, files and environments. Link, don't retell: never restate what a PR, plan, ticket or diff already says.
3. **Risk and what to watch** — what could break, in which environment, and the signal that shows it (error-monitoring issue, log line, behavior).
4. **Open** — each item with a suggested owner, the exact next step, and what is blocked on whom. Rank by urgency; five at most.
5. **How to verify** — the commands or checks that confirm the current state, so they need not trust the note.
6. **Gotchas** — traps hit during the session that they would otherwise repeat.

Write for a colleague, not an agent: plain language, no skill names, no tool names. Use the language the conversation was held in with the team (the `Issue language` from the Orchestrator section, when set, for team-facing text) unless told otherwise.

Redact API keys, tokens, passwords and personal data (emails, phone numbers). Say what was deliberately left out.

If the user passed arguments, they say who takes over and what comes next; tailor the note to that person and task: $ARGUMENTS
