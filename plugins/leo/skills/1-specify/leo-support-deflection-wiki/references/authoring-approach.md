# How to author support / Fin content

Follow this approach when producing support / Fin Help Center content.

## Rule: ground every article in real evidence

Mine actual agent replies/resolutions from conversations; do NOT invent troubleshooting steps.
Where evidence is thin, set expectations + route to support rather than fabricate a fix, and
flag the gap for product input.

**Why:** evidence-based sourcing ("mine the agents' actual replies") prevents wrong self-serve
advice — e.g. wrongly telling users they can delete errored connections themselves, or pointing
securities-import issues to the cash-only Gestisci Connessioni page. Wrong self-serve advice
makes Fin worse, not better.

## How to apply

- For thin themes, do a `get_conversation` pull on resolved tickets to extract verbatim agent
  steps before finalizing.
- Keep distinct request categories in separate articles (feature requests vs provider/bank
  requests are different — different routing/answer).
- Split articles by actual use case, not surface similarity (connection vs import are separate
  flows).
- Publish articles as **drafts** in the support inbox for review before going live.
- Fin guardrails to bake into articles: never promise timelines; never treat a genuine bug as a
  feature request (bugs still route to dev).

## Fin-retrieval article shape

Real customer symptom phrasings (so Fin matches the question) → genuine self-serve steps (the
actual agent resolution) → escalation fallback (what to send support, and when). Cross-reference
related articles where a symptom spans flows.
