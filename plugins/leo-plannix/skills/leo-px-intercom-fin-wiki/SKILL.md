---
name: leo-px-intercom-fin-wiki
description: Use when writing or revising Intercom Help Center articles so Plannix's Fin AI agent can auto-answer recurring, self-resolvable support tickets (connection/import errors, login, missing instruments, feature/provider requests) and deflect them from human teams. Covers evidence-based authoring, ticket-vs-bug triage, and the Plannix data-source model.
allowed-tools:
  - mcp__intercom__search_conversations
  - mcp__intercom__get_conversation
  - mcp__intercom__list_articles
  - mcp__intercom__search_articles
  - mcp__intercom__get_article
---

# Intercom Fin Deflection Wiki

Author Help Center articles that Intercom's **Fin AI agent** retrieves from to auto-answer
recurring, self-resolvable customer requests — deflecting them from Plannix's human support
teams. Published articles are Fin's only retrieval source, so article quality directly
determines deflection quality.

## Why this exists

Recurring answerable tickets (connection errors, login/password, missing instruments,
feature and provider requests) currently reach human teams and burn time on what is usually
just acknowledgement or a known workaround. Good Fin content turns those into instant
self-serve answers. **Wrong self-serve advice makes Fin worse, not better** — so every
article is grounded in real evidence, never invented.

## Core principles (non-negotiable)

1. **Evidence-based, no invention.** Ground every article in real agent replies/resolutions
   mined from actual conversations. Never fabricate troubleshooting steps. Where evidence is
   thin, set expectations + route to support rather than invent a fix — and flag the gap for
   product input.
2. **Deflectable vs genuine bug.** Self-resolvable tickets (how-to, known limitations,
   feature/provider requests) get an article. Genuine bugs still route to the dev team — never
   dress a bug up as a feature request.
3. **One use case per article.** Split by actual flow, not surface similarity. Connection and
   import are DIFFERENT flows → different articles. Feature requests and provider/bank requests
   are DIFFERENT categories → different articles.
4. **Drafts for review.** Always publish as Intercom **drafts** (`state: "draft"`) for human
   review before going live. Drafts are invisible to customers and Fin until published.
5. **Fin guardrails, baked into every article.** Never promise timelines. Never treat a
   genuine bug as a feature request. Prefer a correct escalation-to-support over a confident
   wrong answer.

See `references/authoring-approach.md` for the full authoring rules and Fin-article shape.

## Fin-first article shape (non-negotiable)

Articles are written for **Fin retrieval**, not just human reading. Every wiki article follows this shape:

1. **`TL;DR:`** — a direct, quotable one-sentence answer at the very top (Leo prefers this
   explicit label over "In breve"). This is what Fin surfaces first, so it must stand alone
   and be correct.
2. **`Domande frequenti`** — real, mined user phrasings verbatim as sub-questions
   (`<strong>"..."</strong>`), each with a one-line answer. This is the retrieval-matching
   layer: match how users actually ask.
3. **Self-contained** — restate key cross-referenced facts inline; don't rely on the reader
   following a link (Fin retrieves one article at a time).
4. **Entity keywords in-text** — name the real entities users type (Salt Edge, GoCardless,
   Directa, Fineco, PSD2, ISIN, deposito titoli, PAC, CSM) so retrieval matches.
5. **One intent per article** + explicit scope/boundary + a **`Quando contattare il supporto`**
   escalation section at the end.

## Process

1. **Scope.** Pick a team/queue and its top recurring themes. Prove the pipeline on a small
   pilot before scaling. (Plannix has two support teams — Development and the larger Customer
   Success; see `references/deflection-strategy.md`.)
2. **Sample & mine.** Pull a sample of resolved conversations (delegate the corpus reading to
   a subagent to keep it out of main context). Extract the *verbatim* agent steps that actually
   resolved each theme.
3. **Enrich thin themes.** For themes with thin evidence, do a `get_conversation` pull on
   resolved tickets to extract real resolution steps before finalizing.
4. **Draft.** Write one article per use case as an Intercom draft. Use real customer symptom
   phrasings → genuine self-serve steps → escalation fallback. Body is HTML. File into the
   right collection via `parent_id` + `parent_type: "collection"`.
5. **Review loop.** Hand drafts to the human owner for review; iterate on corrections.
6. **Publish, measure, scale.** Publish + enable for Fin on the pilot queue, measure deflection,
   then roll to the next team and older conversations.

## Knowledge wiki (Karpathy pattern, all-in-Intercom)
Moved to `references/knowledge-wiki.md` unchanged. Read it before this section; do not work from memory.

## Plannix product knowledge (must be correct in articles)

Article correctness depends on getting Plannix's data-source model right — it is non-obvious and
a frequent source of wrong advice. Read `references/plannix-data-model.md` before writing about
connections, imports, balances, or instruments. Key boundaries in brief:

- **Liquidità (cash)** = *connected* automatically via "Gestisci Connessioni" (cash-only page).
- **Deposito titoli (securities/dossier)** = *imported*, never connected; does NOT auto-update →
  user must re-import; if bank import fails, file import (with ISIN per instrument) is the
  recommended alternative.
- **Instruments** come from the market-data provider catalog; missing ones can't be added
  manually (request coverage; workaround = "prodotto contenitore").
- **Manual entry** = offline accounts/intermediaries only, NOT financial instruments.
- **Plannix credentials ≠ bank credentials.** (Do NOT reference legacy products Rendix /
  LixiInvest / Tradix — they no longer exist.)

## Intercom API notes
Moved to `references/intercom-api-notes.md` unchanged. Read it before this section; do not work from memory.

## Permissions

The read-only Intercom calls (`search_conversations`, `get_conversation`, `list_articles`,
`search_articles`, `get_article`) are safe to allowlist so they run without prompting — they
only read data. They are declared in this skill's `allowed-tools` frontmatter.

The **mutating** calls (`create_article`, `update_article`) are intentionally NOT allowlisted:
they change Help Center content and should always prompt for confirmation — even though drafts
are reversible, publishing is visible to customers and Fin.

Tool names above use a generic `mcp__intercom__` prefix. Each user's actual MCP tool names carry
that workspace's server id (e.g. `mcp__<server-uuid>__get_conversation`); adjust the allowlist to
match the server id in your own harness settings if auto-approval doesn't take effect.
