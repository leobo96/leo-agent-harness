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

This skill also maintains a continuously-refined knowledge wiki that lives entirely in
Intercom (no repo, no local markdown). Karpathy layers map onto Intercom-native structures:

- **Raw sources** (immutable evidence): (a) conversations, queried live via MCP, never
  copied (PII stays in Intercom); (b) existing published articles, read in place via MCP;
  (c) the **"Raw sources" collection** (id `19687084`) of draft `[RAW]` articles for material
  with no other Intercom home (data-model, authoring approach, deflection strategy).
- **Wiki** (refined, cross-linked): published Help Center articles in topic collections;
  Fin retrieves from these.
- **index / catalog**: Intercom collections.
- **log**: the append-only **"Refinement log"** draft article (id `15908837`).
- **schema**: this skill.

### Refinement loop (manual + Claude, on-demand)

1. **Ingest** — mine new resolved tickets via MCP (they stay in Intercom); drop any new
   docs/notes as `[RAW]` drafts into the Raw sources collection.
2. **Refine** — read the raw sources (conversations + `[RAW]` drafts) plus the existing
   published articles; create/update draft wiki articles grounded in cited evidence, add or
   repair cross-links, and append a Refinement-log entry. Where evidence is thin: set
   expectations + route to support, flag the gap — never invent. Where a theme is a genuine
   bug (not self-serve), flag it to dev in the log — do NOT author a self-serve article.
3. **No separate publish step** — author as draft → human review → publish. All in Intercom.

Before authoring, reconcile against existing coverage (`list_articles`): if a category is
already covered by a live article, refine that article rather than create a duplicate
(one use case per article).

### Gotchas

- **No `create_collection`; Knowledge Hub folders are not valid parents.** `create_article`'s
  `parent_type: "collection"` only accepts classic Help Center collection ids; a Knowledge
  Hub folder id returns "Collection not found". Create collections in the Help Center UI and
  read the id from the collection URL.
- **Re-parenting can auto-publish.** An `update_article` that sets `parent_id` has been
  observed to flip a draft to `published`. Always pass `state: "draft"` explicitly on such
  updates and verify the returned `state`/`url` afterwards.

### Wiki IDs (workspace rhj108kl)

- Raw sources collection: **19687084**; Refinement log: **15908837**.
- Refined **Wiki collection: 19687456** — the 19 consolidated, Fin-first draft articles distilled
  from the raw sources live here (drafts pending human review before publish).
- `[RAW]` drafts: data-model **15908834**, authoring **15908835**, deflection **15908836**.
- Topic collections: connections/import **8872944**, instruments/prices/portfolio **8789123**,
  general/manage assets/login **7523219**.
- Token owner `author_id`: **7568822**. Teams: Customer Success **7140559**, Development **7140565**.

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

- Tools: `search_conversations`, `get_conversation`, `list_articles`, `search_articles`,
  `get_article`, `create_article`, `update_article`.
- `create_article`/`update_article` with `state: "draft"` keeps articles invisible until
  published (safe, reversible).
- `author_id` is required but Intercom overrides it to the API token owner.
- `parent_id` + `parent_type: "collection"` files an article into a collection. There is no
  list-collections tool — discover collection IDs via `list_articles`.
- Article body is HTML.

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

