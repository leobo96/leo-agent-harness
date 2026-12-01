---
name: leo-px-curate-wiki
description: Use when asked to curate or refresh the LLM wiki in .docs/wiki/ from the raw sources: proposes each change for approval, never auto-writes. Optional argument is the domain or page (for example roadmap); without one it picks the most stale page.
disable-model-invocation: true
---

# Curate Wiki

Maintain the curated knowledge wiki at `.docs/wiki/`. On-demand only — every change is
proposed and human-approved, never auto-written. Announce: "Curating the wiki from raw sources."

## Audience

**Humans are the primary readers** (agents are secondary — they cope fine with prose).
Write for a new engineer or PM orienting themselves: lead with narrative and the *why*,
use a Mermaid diagram wherever a flow or structure is clearer shown than listed, and keep
paragraphs readable. Code pointers exist to help a person find their way, not to be an
exhaustive machine index — cite the handful that matter, not every file.

## Layers (do not confuse)

- **Output** (you WRITE, only via approval): `.docs/wiki/` — a **guided learning path** (for
  onboarding), all in Italian:
  - `WIKI.md` — the ordered path home ("Inizia qui" → Panoramica → Concetti → Domini → Infrastruttura).
  - `00-panoramica.md` — product journey + stack overview.
  - `concetti/` — cross-cutting mental models (DDD, convenzioni, eventi, auth, persistenza).
  - `domini/NN-<slug>.md` — ONE article per domain (product + how-it's-built + flows together), numbered by user-journey order.
  - `infrastruttura/` — CI/CD, frontend, email. No product/engineering split.
- **Raw input** (you READ): `.docs/raw-sources/**` — messy, overlapping, append-only human docs.
- **External sources** (you READ, NEVER write; see `.docs/raw-sources/external-sources.md`):
  `.understand-anything/*.json` (code graph, approximate/may be stale) and `.claude/rules/*.md`
  (enforced conventions — link, never restate).
- Do NOT read personal memory; do NOT read raw source code (trust the graph for code facts).
- Do NOT move or write `.claude/rules/`, `.understand-anything/`, `.docs/plans/`, `.docs/superpowers/`.

## Page contract

Every article opens with a one-line `> **TL;DR** — …`. Domain articles (`domini/NN-<slug>.md`)
use this shape (product + engineering together — NOT split):
```markdown
# <Dominio>
> **TL;DR** — <1–2 frasi>
## Cosa fa            <!-- contesto prodotto, senza codice -->
## Com'è costruito     <!-- narrazione + ```mermaid quando chiarisce il flusso -->
## Flussi             <!-- dal domain-graph: nome flusso, entry point inline, scopo, step con [src/...] -->
## Dove vive il codice
> Code map — verify against the live tree; may be stale.
<!-- i pochi path che contano, ruolo in una riga; gotcha -->
```
Concept articles (`concetti/`) are cross-cutting mental models; infra articles
(`infrastruttura/`) are cross-cutting technical concerns. Pull `## Flussi` from
`.understand-anything/domain-graph.json` (flows/steps for the domain).

## Process

1. **Scope.** If `$ARGUMENTS` names a domain, curate that page. Else list `.docs/wiki/` +
   `WIKI.md`, skim `.docs/raw-sources/`, and propose which page to curate (new or most stale).
2. **Gather.** Read the current wiki page (if any) + the raw-sources files relevant to the
   domain + relevant external-source facts (graph + rules, via `external-sources.md`). Note
   the graph's staleness warning.
3. **Diff.** Identify what's new, changed, contradicted, or now-stale vs the current page.
   Prefer distillation and dedup over copy-paste; the wiki is high-signal, not a mirror.
4. **Propose.** Present the proposed article edits (which section changes), plus any
   `WIKI.md` path update. Show a before/after for changed sections.
5. **Approve → write.** Only after explicit approval: write the article at its path
   (`domini/NN-<slug>.md`, `concetti/…`, `infrastruttura/…`), and update the `WIKI.md` path.

## Guardrails

- Never invent facts; every wiki claim must trace to a raw source or an external source.
- "Cosa fa" stays code-free; "Dove vive il codice" always carries the verify disclaimer.
- The wiki links to a rule as an external source rather than restating its text.
- Bootstrap one page at a time — do not mass-generate all pages in one run.
- Keep `WIKI.md` pointers to one line each.
