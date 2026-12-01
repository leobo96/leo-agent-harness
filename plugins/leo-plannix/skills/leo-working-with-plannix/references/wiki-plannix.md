# Wiki values (Plannix)

Values for the wiki keys that `/leo:leo-curate-wiki` reads. The wiki is in Italian.

## Keys
- **Wiki directory:** `.docs/wiki/`
- **Wiki index file:** `WIKI.md`
- **Wiki raw sources:** `.docs/raw-sources/**`
- **Wiki language:** Italian
- **Wiki layout:** this file, section Layout
- **Wiki external sources:** `.understand-anything/*.json` (code graph, approximate, may be stale) and `.claude/rules/*.md`; the list is `.docs/raw-sources/external-sources.md`
- **Wiki protected paths:** `.claude/rules/`, `.understand-anything/`, `.docs/plans/`, `.docs/superpowers/`

## Layout
- `WIKI.md`: the ordered path home ("Inizia qui", Panoramica, Concetti, Domini, Infrastruttura).
- `00-panoramica.md`: product journey and stack overview.
- `concetti/`: cross-cutting mental models (DDD, convenzioni, eventi, auth, persistenza).
- `domini/NN-<slug>.md`: one article per domain, numbered by user-journey order.
- `infrastruttura/`: CI/CD, frontend, email. No product and engineering split.

## Domain article template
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
`## Flussi` comes from `.understand-anything/domain-graph.json` (flows and steps for the domain).
