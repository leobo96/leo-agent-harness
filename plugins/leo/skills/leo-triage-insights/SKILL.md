---
name: leo-triage-insights
description: Use when the user explicitly asks to check or capture learnings, update or prune memory, improve the process after a non-trivial session, or triage the /insights report for net-new suggestions. Never activates on its own.
disable-model-invocation: true
---

Reflect on this session and update the notes a future session will read. Few lines, high
signal. `$ARGUMENTS`: `deep` = also mine past sessions (see bottom); other words = focus topic.

## 1. Find what is worth keeping

Scan the session for, in this order:

1. **Corrections.** Every redirect, revert, rejected approach, "no, I meant", repeated re-ask.
   Each is the highest-signal learning. State the why.
2. **Short or ambiguous user messages** ("minimal", "just X", a one-word reply). Did I read
   the scope right? A fragment is usually a preference about the whole product or design,
   not only the last thing I wrote. If I guessed the scope, say so and record the real one.
3. **Confirmed approaches** the developer approved without pushback.
4. **Surprises**: a command, tool or site that behaved unexpectedly, and the fix.
5. **Claims I did not verify** (something I wrote as fact from research, memory, or a
   summary). Verify now, or mark it unverified in the note.

6. **Extractable duplicates** in the code written this session: the same markup and classes
   already copied in 2+ places with the same intent (unifying existing copies is cleanup; a new shared abstraction still needs 3+ consumers, `leo-engineering-principles`): unify onto one home and replace every copy now, in the same PR;
   leave it alone when the copies differ in intent (two links with different analytics events).

**Keep only what is repeatable and transferable.** Repeatable: it will come up again, not
just in this conversation. Transferable: it applies beyond the exact file or task, so
state it as a general rule with the specific case as the example, never as a description
of what happened. A lesson that fails either test is a one-off and is dropped.

Also drop anything the repo already records (code, git, existing rules). If a candidate is
derivable from the code, ask what was non-obvious about it and keep that.

## 2. Route each item to one home

| Item | Home |
| --- | --- |
| Repeatable fact about the project: build quirk, source behaviour, wire constraint | `CLAUDE.md` "Gotchas" section |
| The developer's preference or habit (workflow, taste, how they communicate) | personal memory by default; `.claude/rules/working-with-<name>.md` only when the developer says it is a repo or team rule |
| Product decision or constraint | `PRODUCT.md` (or the repo's product doc) |
| Transferable beyond this repo (a habit or taste that holds across projects), or not yet a team convention | personal memory (`feedback` / `user` / `reference`) |
| Process slip of mine | the matching row above, written as a rule that prevents it |

Create the Gotchas section or the developer file if it is missing. Check for an existing
entry first and update it instead of adding a duplicate. Keep the repo's note density: one
terse line per item, with the why when it is not obvious. Write product facts in product
terms, with no code references.

## 3. Apply

- **Notes files** (Gotchas section, developer file, product doc, personal memory): edit
  them directly, then show the diff. Do not commit unless asked; when asked, make it its
  own docs commit.
- **Shared rule docs, hooks, `settings.json`, skills**: draft the change and ask first.
  A skill that misfired, a missing hook, a recurring permission prompt: name the fix and
  the skill that applies it (`update-config`, `fewer-permission-prompts`).
- A note that duplicates a committed rule gets deleted. A note that turned out wrong gets
  fixed or deleted.

## 4. Review my own process

Name concrete wrong turns and the better move, not "be more careful":

- A misread request, and the early signal that would have caught it.
- Work done in the wrong order (built before approval, committed before asked).
- A claim stated as fact without a check.
- Effort mis-sized: heavy ceremony on a small change, or shipping without the check that proves it.

Record an item as a rule only if it is repeatable and transferable. One-offs are not notes.

## Output

Lead with what changed: files edited and the one-line gist of each. Then the self-review
in at most three bullets. End with anything awaiting approval. If nothing was worth
keeping, say so in one line.

## Deep

Mine `~/.claude/projects/<slug>/*.jsonl` modified in the last 7 days, excluding this
session. Never read a transcript whole. Keep only genuine typed turns: `type=="user"` with
string `message.content` not starting with `<`, `Caveat`, `[Request interrupted`, or
`This session is being continued`. Prefilter with `grep -a '"role":"user","content":"'`
before parsing, and use a short Python one-shot over large corpora (a per-line `jq` times
out). Rank by recurrence: patterns in two or more sessions come first. Dedup against the
existing notes. Say how many sessions were scanned.

## Memory rot (only on "prune memory")

Read every memory file and flag: stale (a snapshot with no lasting lesson), covered by a
committed rule, duplicate, contradicted, or padded. Ask before deleting or rewriting, and
fix the `MEMORY.md` index afterwards.

## Also covers
- **Triage the insights report:** When asked to triage insights or act on the /insights report: read `references/triage-insights.md`.
