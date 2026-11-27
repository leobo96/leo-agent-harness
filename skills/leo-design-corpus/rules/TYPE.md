# TYPE (pilot, draft)

Project values (sizes, families, scale) come from DESIGN.md; a rule here states the principle and cites it.

## TYPE-001 One scale
Rule: set text only from the project's type scale; no one-off sizes.
Why: ad-hoc sizes break rhythm and cost hierarchy.
Check: R. Compare rendered font sizes with the scale; any size off the scale is a finding.
Severity: P2 (P1 if it breaks the hierarchy of a primary screen).
Fix: change the size to the nearest scale step.
Source: DESIGN.md Typography.

## TYPE-002 Hierarchy reads in two seconds
Rule: each screen has one primary heading, and size or weight, not colour alone, separates heading, label and body.
Why: the eye needs an entry point.
Check: R. Name the three things the eye lands on first; they must be the intended ones.
Severity: P1.
Fix: raise the primary, lower the rest.
Source: leo-design-review checklist.

## TYPE-003 Line length and leading for reading text
Rule: running text stays between about 45 and 80 characters per line, with leading of 1.4 or more.
Why: shorter or longer lines slow reading.
Check: R. Measure the widest paragraph at 1440 and 390.
Severity: P2.
Fix: cap the container width (ch units) and set leading.
Source: leo-design-review checklist.

## TYPE-004 Minimum size on phone boards
Rule: body text is at least 16px and no text is under 12px on a 390 board.
Why: smaller text is unreadable and triggers zoom.
Check: R. Smallest rendered size on phone boards.
Severity: P1 under 12px, P2 under 16px for body.
Fix: raise the size.
Source: emil-touch-and-accessibility.

## TYPE-005 Numbers align
Rule: amounts and figures in columns use tabular numerals and a consistent decimal format.
Why: unaligned figures are hard to compare.
Check: R. Look at any column of amounts.
Severity: P2.
Fix: tabular numerals; one format.
Source: DESIGN.md Typography.
