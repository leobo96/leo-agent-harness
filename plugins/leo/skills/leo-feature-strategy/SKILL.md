---
name: leo-feature-strategy
description: Use when a marketing or product idea (campaign, offer, referral, gift, pricing, new flow) has to become a spec and a PRD page with a decisions tab, or when new input arrives for a feature that already has one (PM requirements, meeting notes, Slack thread, review comments, a changed deadline). Product thinking only, never Linear. Invoked as /leo-feature-strategy, optionally with the PRD page link or pasted notes.
---

# leo-feature-strategy: from a marketing idea to decided specs

One **PRD page** (a claude.ai artifact: document tab + decisions tab with a shared database) is the source of truth for a feature. This skill builds and evolves it: spec, code grounding, research, decisions. Every run moves the feature forward from where it is: a rerun reads the current state, applies the new input, and skips every stage that has nothing new.

**This skill never touches Linear**: no reads, no writes, no project or issue links. Turning the page into milestones and issues is [`leo-feature-ops`](../leo-feature-ops/SKILL.md), run after this skill whenever the page version changes.

Product work, done by the main session (not coders). Page text in the repo's `Issue language` (else English); this skill in English. Keys come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`): `Tracker`, `Domains` (domain rules to respect), `Issue language`.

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
| 7 Handoff | the runner knows to run `leo-feature-ops` | the page version changed in this run |

## 1. Spec (new features only)

- No written spec: give the owner [marketer-interview-prompt.md](marketer-interview-prompt.md) to run in claude.ai, or run the same interview here with AskUserQuestion (one topic per round, recommended option first).
- A spec arrives as a file, a doc or pasted text: keep its wording; it becomes the document tab.

## 2. Ground every open point in the code

- Read the wiki (`.docs/wiki/WIKI.md`) and the modules the feature touches: what the code does **today** goes in each decision card's `now` line, with the file.
- Check access and permissions for every user type in the spec (active, ex-customer, Roadmap-only, lead): route gates, roles, entitlements. Missing access is the most common hidden requirement.
- Respect the domain rules in the repo's `Domains` key and the team memories (which service owns which data, where internal views live).

## 3. Research (when the feature follows a known pattern)

One background `general-purpose` agent on `sonnet`: how 6–10 established products handle the pattern, a comparison table, standard practices, recommendations for this product, source URLs, unverified claims marked. Its findings become options and recommendations on the cards, and one paragraph in the page (the versions row or a research section).

## 4. Build or update the page
This section moved to `references/build-page.md`. Read it before working on this topic.

## 5. Decide
This section moved to `references/decide.md`. Read it before working on this topic.

## 6. Communicate

- Owners of open cards (owner names in the page's info block and `OWNER_LABEL`): one channel message per round, in the channel the user names (ask once, suggest the feature's product channel), in the format of the user's Slack memory if present, with the page link and the cards they own. Draft first; post only when the user says so.

## 7. Handoff

End every run that changed the page with one line: the new page version, what changed, and "run `/leo-feature-ops <page link>` to update Linear". This skill stops there.

## Artifact mechanics that bite

| Symptom | Fix |
|---|---|
| A decisions write is refused | the doc exists: read it, pass its `version` as `if_version` |
| The page republish is refused | read the artifact first, merge, republish |
| Viewers outside the org cannot see decisions | the page was published from a personal account: republish from the Team organisation |

## Files

- [prd-page.template.html](prd-page.template.html): page with the document skeleton, styles, tabs and the decisions engine (shared database, open and decided tabs, reopen, owner filter).
- [marketer-interview-prompt.md](marketer-interview-prompt.md): prompt for Marketing or PM to run in claude.ai to turn an idea into a PRD draft.
