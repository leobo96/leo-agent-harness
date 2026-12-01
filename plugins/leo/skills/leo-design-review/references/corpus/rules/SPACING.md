# SPACING (pilot 2, draft)

Terms: **scale** = the project's DESIGN.md spacing scale (none in DESIGN.md, or the canvas CSS has no spacing scale: SPACE-001 is n/a; a scale in a file the CSS says it replaces does not count). **Group** = items that belong together (a label and its field, a card's content).

## SPACE-001 One spacing scale
Rule: gaps and padding come from the spacing scale.
Why: ad-hoc values break rhythm.
Check: R. Compare gaps and padding from source or computed style with the scale; off-scale values are findings.
Severity: P2.
Fix: use the nearest step.
Source: DESIGN.md Layout.

## SPACE-002 Proximity shows grouping
Rule: space inside a group is smaller than space between groups.
Why: proximity tells users what belongs together.
Check: R. For each group, inner gap is under the gap to the next group; equal gaps between a hint and the field above and the next field = P2.
Severity: P2 (P1 if two groups read as one in a form).
Fix: tighten inside, widen between.
Source: leo-design-review checklist 4.

## SPACE-003 Alignment
Rule: elements in a column share an edge, and nothing sits more than 1px off a shared edge.
Why: near-misses read as mistakes.
Check: R. Compare left edges in each column and baselines in each row.
Severity: P2.
Fix: align to the grid.
Source: leo-design-review checklist 4.

## SPACE-004 Content width is capped
Rule: running text and forms stay inside a maximum content width; nothing stretches across a wide board.
Why: long lines and wide forms slow reading.
Check: R. Widest text block and form at the board's own width. Defaults when DESIGN.md is silent: running text 80 characters, forms 640px.
Severity: P2.
Fix: set a max width.
Source: leo-design-review checklist 4.

## SPACE-005 Phone boards are re-laid out
Rule: a 390 board reflows the content; it does not scale down a desktop layout, and nothing scrolls sideways.
Why: shrunk desktop layouts are unusable.
Check: R. Compare the 390 board with its desktop board; look for horizontal scroll. A desktop board with no 390 board: n/a. A crop on a 390 board is graded under HIER-005, not here.
Severity: P1 for horizontal scroll or unusable controls, else P2.
Fix: stack and resize for phone.
Source: leo-design-review checklist 6.
