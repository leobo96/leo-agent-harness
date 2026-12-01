---
name: leo-support-deflection-wiki
description: Use when writing or revising support-center articles so the support inbox's AI agent can auto-answer recurring, self-resolvable tickets and deflect them from human teams, or when mining resolved conversations for that content. Covers evidence-based authoring, ticket-versus-bug triage and the article shape; needs the repo's `Support inbox` key.
allowed-tools:
  - mcp__intercom__search_conversations
  - mcp__intercom__get_conversation
  - mcp__intercom__list_articles
  - mcp__intercom__search_articles
  - mcp__intercom__get_article
---

# Support deflection wiki

Keys come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`): `Support inbox` (the tool; no value means say so and stop), `Product knowledge` (the repo's reference for how its product works, read before writing about it), `Support knowledge ids` (collections, teams, author), `Issue language`. Tool calls and traps are in the tool's file under `references/` (`references/intercom.md`). The published articles are the AI agent's only retrieval source, so article quality is deflection quality.

## Core principles (non-negotiable)
1. **Evidence-based, no invention.** Ground every article in real agent replies mined from actual conversations. Where evidence is thin, set expectations and route to support rather than invent a fix, and flag the gap for product input. Wrong self-serve advice makes the AI agent worse, not better.
2. **Deflectable versus genuine bug.** How-to, known limitations and feature or provider requests get an article. A genuine bug still routes to the dev team; never dress it up as a feature request.
3. **One use case per article.** Split by actual flow, not surface similarity; different request categories get different articles.
4. **Drafts for review.** Publish as drafts for human review; drafts are invisible to customers and the AI agent until published.
5. **Guardrails in every article.** Never promise timelines; prefer a correct escalation to a confident wrong answer.

See `references/authoring-approach.md` for the full authoring rules.

## Article shape (for retrieval)
1. **`TL;DR:`** a direct, quotable one-sentence answer at the very top; it must stand alone and be correct.
2. **A frequently-asked-questions block** of real, mined user phrasings verbatim, each with a one-line answer: this is the retrieval-matching layer.
3. **Self-contained:** restate key cross-referenced facts inline; the agent retrieves one article at a time.
4. **Entity keywords in the text:** name the real entities users type (providers, banks, standards, product terms).
5. **One intent per article**, an explicit scope, and a "when to contact support" section at the end.

## Process
1. **Scope.** Pick a team or queue and its top recurring themes; prove the pipeline on a small pilot before scaling.
2. **Sample and mine.** Pull resolved conversations (delegate the corpus reading to a subagent) and extract the verbatim agent steps that resolved each theme.
3. **Enrich thin themes** with a conversation pull on resolved tickets before finalizing.
4. **Draft** one article per use case: real customer symptom phrasings, genuine self-serve steps, escalation fallback. Read `Product knowledge` first so the facts are right.
5. **Review loop:** hand drafts to the human owner and iterate on corrections.
6. **Publish, measure, scale:** publish and enable for the AI agent on the pilot queue, measure deflection, then roll to the next team and older conversations.

## Knowledge wiki
This section moved to `references/knowledge-wiki.md` unchanged in method (the all-in-inbox wiki: raw sources, refinement log, refined articles). Read it before building or refining the wiki.

## Permissions
The read-only calls (`search_conversations`, `get_conversation`, `list_articles`, `search_articles`, `get_article`) are allowlisted in this skill's `allowed-tools`. The mutating calls (`create_article`, `update_article`) are intentionally not allowlisted: they change support content and always prompt. Tool names use a generic `mcp__intercom__` prefix; a workspace's actual names carry its server id, so adjust the allowlist if auto-approval does not take effect.
