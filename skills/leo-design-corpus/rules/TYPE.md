# TYPE (pilot, draft)

Terms: **scale** = the project's DESIGN.md type scale; a canvas's own CSS counts only if DESIGN.md is unavailable and the CSS says it copies it, and then the review header says so. **Embedded preview** (an email or page mock inside a board) is judged on its own heading, separately from the board's chrome, and is held to the app scale only if DESIGN.md says emails follow it; its size never outranks the board's title under TYPE-002; a preview board with no title of its own is judged on the preview's heading alone. **Primary heading** on an overlay board (sheet, dialog) = the overlay's title; the dimmed page behind is ignored. **Existing app chrome** (tab bar, header) is held to TYPE-004 like any text. **body** = the default paragraph and form text (labels, captions and helper text are not body; they are held to the 12px minimum only); TYPE-002 applies to every board, but a figure on an existing app surface that the board reuses unchanged (for example Home KPI cards) is not compared with the board's heading; **running text** = a paragraph of two or more lines; **column** = two or more amounts stacked in one vertical list; none on the board: TYPE-005 is n/a. A caption of two or more lines is running text. **Tie** (two elements of the same size and weight competing for first, such as heading and price): one P2 under TYPE-002, naming both. Sizes are read from the board's source or computed style; a canvas still has no scale of its own, so the project's DESIGN.md scale is the only scale (none available and the canvas CSS does not claim to copy one: TYPE-001 is n/a; where two scales coexist in the canvas CSS, the one the boards mostly use is the scale and the other is a P3 note; only the CSS's named type classes (such as `.t-*`) are the scale, any other size on a board is a TYPE-001 one-off, but TYPE-004 floors apply to every size). A size or leading that DESIGN.md lists as a scale step is not a finding under TYPE-001 or TYPE-003. TYPE-004 is not relaxed by the scale: its floors (16px body, 12px minimum) apply even to a scale step, and a scale step below a floor is reported as `corpus-conflict` (TYPE-004 vs the step) and scored for neither.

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
Check: R. List what the plan says is primary; the largest or heaviest element on the board must be that. No plan: the board's primary action or heading.
Severity: P1.
Fix: raise the primary, lower the rest.
Source: leo-design-review checklist.

## TYPE-003 Line length and leading for reading text
Rule: running text stays between about 45 and 80 characters per line, with leading of 1.4 or more.
Why: shorter or longer lines slow reading.
Check: R. Measure the widest running-text paragraph at the board's own width and at the phone board.
Severity: P2.
Fix: cap the container width (ch units) and set leading.
Source: leo-design-review checklist.

## TYPE-004 Minimum size on phone boards
Rule: body text is at least 16px and no text is under 12px on a 390 board.
Why: smaller text is unreadable and triggers zoom.
Check: R. Smallest size on 390 boards, from source or computed style, confirmed on the screenshot. The size the board renders at its own width counts; a size set only by a touch-device media query is not drawn and not scored.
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
