---
name: leo-px-feature-strategy
description: Use when a Plannix marketing or product idea (campaign, offer, referral, gift, pricing, new flow) has to become a spec and a PRD page with a decisions tab, or when new input arrives for a feature that already has one (PM requirements, meeting notes, Slack thread, review comments, a changed deadline). Product thinking only, never Linear. Invoked as /leo-px-feature-strategy, optionally with the PRD page link or pasted notes.
---

# leo-px-feature-strategy: from a marketing idea to decided specs

One **PRD page** (a claude.ai artifact: document tab + decisions tab with a shared database) is the source of truth for a feature. This skill builds and evolves it: spec, code grounding, research, decisions. Every run moves the feature forward from where it is: a rerun reads the current state, applies the new input, and skips every stage that has nothing new.

**This skill never touches Linear**: no reads, no writes, no project or issue links. Turning the page into milestones and issues is [`leo-px-feature-ops`](../leo-px-feature-ops/SKILL.md), run after this skill whenever the page version changes.

Product work, done by the main session (not coders). Page text in Italian; this skill in English.

## 0. Every run starts here: find the state

1. **Locate the feature.** The PRD page link from the argument; otherwise ask once with AskUserQuestion (the page link, or "new").
2. **Read what exists**, in parallel: the page (Artifact `read`) and its decisions (`ArtifactData` `list` on collection `decisions`; a doc with an answer and no `reopened: true` is decided); the new input the user brought.
3. **Know who is running.** `OWNER_LABEL` in the page maps owner keys to people (for example `tech` → the technical lead, `mkt` → Marketing). Ask once if it is not clear who the runner is.
4. **Fill the stage table** and say in one line which stages run and which are skipped:

| Stage | Done when | Run again only if |
|---|---|---|
| 1 Spec | a PRD draft or page exists | none exists |
| 2 Code grounding | every open card has a `now` line | new input touches code areas not read yet, or a card is reopened (re-check its `now`) |
| 3 Research | a research summary is in the page | the input brings a new pattern (gifting, referrals, scheduling…) |
| 4 Page | page version matches the last decisions | any input or decision changed it |
| 5 Decisions | no open card owned by the person running | open cards they own, or a conflict |
| 6 Communication | owners of open cards were asked | new cards for someone else |
| 7 Handoff | the runner knows to run `leo-px-feature-ops` | the page version changed in this run |

## 1. Spec (new features only)

- No written spec: give the owner [marketer-interview-prompt.md](marketer-interview-prompt.md) to run in claude.ai, or run the same interview here with AskUserQuestion (one topic per round, recommended option first).
- A spec arrives as a file, a doc or pasted text: keep its wording; it becomes the document tab.

## 2. Ground every open point in the code

- Read the wiki (`.docs/wiki/WIKI.md`) and the modules the feature touches: what the code does **today** goes in each decision card's `now` line, with the file.
- Check access and permissions for every user type in the spec (active, ex-customer, Roadmap-only, lead): route gates, roles, entitlements. Missing access is the most common hidden requirement.
- Respect the domain rules in CLAUDE.md `## Orchestrator` → Domains and the team memories (for example: Helix only manages subscriptions; product data and internal views live in the module and `plannix-internal-web`).

## 3. Research (when the feature follows a known pattern)

One background `general-purpose` agent on `sonnet`: how 6–10 established products handle the pattern, a comparison table, standard practices, recommendations for Plannix, source URLs, unverified claims marked. Its findings become options and recommendations on the cards, and one paragraph in the page (the versions row or a research section).

## 4. Build or update the page

- **New page:** copy [prd-page.template.html](prd-page.template.html) to the scratchpad, replace every `{{…}}`. Load `artifact-capabilities`; publish with `capabilities: {db: {}, user: {scopes: ["profile"]}}` from the **plannix.co Team organisation** (a personal account cannot share the decisions database).
- **Existing page:** Artifact `read` saves the full page to a local file and names it: edit that file and republish it to the same URL with the next version, from the same Team organisation.
- Document rules: canonical PRD sections; every requirement and row tagged C (confirmed), D (derived) or A (open, points to a card); requirement IDs stable (new ones appended, never renumbered); a diagram only where it replaces text; a row in **C · Versioni** per version saying what changed and from which input.
- Decision cards live in the `DECISIONS` array: `id`, `owner` (a key of `OWNER_LABEL`), `title` (the question), `ctx` (why, where it came from, what it blocks), `now` (code today), `fields` (radio with the recommended option first, plus a note). Group IDs by source (A from the spec, Q technical, M copy, L links…). A **round** is one run that brings new input: its new cards continue the numbering of the round's group (G23 after G22), or open a new letter when the topic is new. IDs are never reused.
- **Change of owner** (someone says a card is theirs): change `owner` on the card, the owners table in the page, and a line in `ctx` with the date.
- **State lives in the database, cards in the array.** The `DECISIONS` array defines the question and options; the `decisions` collection holds the answer. The page's «Salva» overwrites the doc (which clears `reopened`); «Riapri» deletes it.
- After editing the script, check it parses (`node --check` on the extracted `<script>`).

## 5. Decide

- **Classify each new input item** before touching anything:

| Item | Action |
|---|---|
| Already covered by a decided card or requirement | nothing; cite it |
| Contradicts a decided card (whoever brings it: PM, meeting, owner) | **reopen** it: add the new option first, update `ctx` with the source and date, `update` its doc with `reopened: true` and a `note` (the previous choice stays as context); never overwrite silently. The card's owner decides again |
| Adds an option or wording to an open card | add it as the first option or in `ctx`, credit the source; record nothing |
| Changes a date (deadline, launch, delivery) | update the cards and requirements that depend on it, the **Tappe** table and the **Comunicazioni** rows; `leo-px-feature-ops` moves the due dates |
| New requirement or open question | new card |
| Task for a person (review, share, measure) | a message or a line for `leo-px-feature-ops`, not a card |

- Before asking, check each input against the **other** decided cards and the dates; put any clash in the same round.
- Ask the person running only about **their own** cards: AskUserQuestion, at most 4 questions per round, recommended option first with a one-line why, blocking cards first (anything due before launch).
- An answer that asks to check something (code, permissions) is checked before saving.
- Save with `ArtifactData`: `set` on `decisions/<id>` with `recordedFor`, `at`, the answer fields and `note`. A doc that exists (a reopened card has one) needs `if_version` from the `get` or `list` that read it; keep its old note as context in the new one. Several answers go in one `batch`. Cards owned by someone else stay open: never record a decision for them.
- Then update the document tab: requirements, flows, rules, communications, versions.

## 6. Communicate

- Owners of open cards (owner names in the page's info block and `OWNER_LABEL`): one channel message per round, in the channel the user names (ask once, suggest the feature's product channel), in the format of the user's Slack memory if present, with the page link and the cards they own. Draft first; post only when the user says so.

## 7. Handoff

End every run that changed the page with one line: the new page version, what changed, and "run `/leo-px-feature-ops <page link>` to update Linear". This skill stops there.

## Artifact mechanics that bite

| Symptom | Fix |
|---|---|
| A decisions write is refused | the doc exists: read it, pass its `version` as `if_version` |
| The page republish is refused | read the artifact first, merge, republish |
| Viewers outside the org cannot see decisions | the page was published from a personal account: republish from the Team organisation |

## Files

- [prd-page.template.html](prd-page.template.html): page with the document skeleton, styles, tabs and the decisions engine (shared database, open and decided tabs, reopen, owner filter).
- [marketer-interview-prompt.md](marketer-interview-prompt.md): prompt for Marketing or PM to run in claude.ai to turn an idea into a PRD draft.
