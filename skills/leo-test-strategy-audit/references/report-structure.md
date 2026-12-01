# Report structure (publish as an artifact)

Header: date, constraints (machine, agent count, CI budget, advisory vs gating, out of scope), one-line summary. State that Part 1 is general practice and Parts 2–3 are measured or marked estimated.

1. **Industry landscape:** test shapes table, recurring practices, notable hacks (use the industry landscape reference listed in `SKILL.md`; no unsourced numbers).
2. **What the repo does today:** status table (area, status, what it does, **compared with industry**: follows / partly / differs / no equivalent, with a note on each deviation); charts drawn to scale for CI time and memory; a signals table with a measured/estimated column.
3. **Opportunities:** at most ten, ranked, each with an effort/severity pill, the evidence, and an **industry gap** line (what industry does, how the repo differs); a table of industry practices not used yet with a verdict (later / skip) and why; a separate small table for non-test items.

Footer: sources and what was not verified. Keep claims traceable; charts need a table or labels, both themes readable.

## Delivery

The deliverable is the published artifact link. Keep the page title stable ("<Repo> test strategy audit"), republish to the same URL on revisions, and mark verdicts that are judgment, not measurement.
