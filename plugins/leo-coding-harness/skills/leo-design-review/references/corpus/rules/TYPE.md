# TYPE (pilot, draft)

Project values (sizes, families, scale) come from DESIGN.md; a rule here states the principle and cites it.

## Terms
- **Scale:** the DESIGN.md type scale. If DESIGN.md is unavailable, the canvas CSS's named type classes (such as `.t-*`) count when the CSS says it copies DESIGN.md; the review header says so. With two scales in the CSS, the one most boards use is the scale and the other is a P3 note. With neither: TYPE-001 is n/a.
- **Body:** default paragraph and form text. Labels, captions and helper text are not body; they are held to the 12px minimum only.
- **Running text:** a paragraph of two or more lines, captions included.
- **Column:** two or more amounts stacked in one list. None on the board: TYPE-005 is n/a.
- **Primary heading:** on an overlay board (sheet, dialog) the overlay's title; the dimmed page behind is ignored.
- **Embedded preview:** an email or page mock inside a board. Judged on its own heading, separately from the board's chrome; held to the app scale only if DESIGN.md says emails follow it; never outranks the board's title; a preview board with no title is judged on the preview's heading alone.
- **Existing app chrome** (tab bar, header) is held to TYPE-004 like any text. A figure on an existing surface the board reuses unchanged (Home KPI cards) is not compared with the board's heading.
- **Tie:** two elements of the same size and weight competing for first (heading and price): one P2 under TYPE-002 naming both.

## Reading sizes
Sizes come from the board's source or computed style, confirmed on the screenshot. A size off the scale is a TYPE-001 one-off. A size or leading that is a scale step is not a finding under TYPE-001 or TYPE-003. TYPE-004's floor (12px minimum) applies even to a scale step; a step below a floor is a `corpus-conflict` (TYPE-004 vs the step), scored for neither.

A size that DESIGN.md defines only for one component (for example `tag-xs`) is a scale step on that component only; elsewhere it is off the scale. On that component a size under TYPE-004's floor is a `corpus-conflict`, scored for neither. A size set only by a touch media query (`pointer: coarse`) is not drawn and is not scored under any rule or floor check; the floor's touch-target check uses the drawn size too.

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
Check: R. Each board has one heading that is larger or heavier than label and body, and colour alone never separates them. Which element is the focal point is HIER-001, not this rule; a tie is one P2 here.
Severity: P2 (P1 if heading, label and body cannot be told apart on a primary screen).
Fix: raise the heading or lower the rest.
Source: leo-design-review checklist.

## TYPE-003 Line length and leading for reading text
Rule: running text stays between about 45 and 80 characters per line, with leading of 1.4 or more.
Why: shorter or longer lines slow reading.
Check: R. Measure the widest running-text paragraph at the board's own width and at the phone board.
Severity: P2. Open `corpus-conflict` with DESIGN.md's Column Measure Rule (85 to 95 characters accepted inside cards): lines of 81 to 95 characters inside a card are scored for neither until the design owner decides (same decision as TYPE-004).
Fix: cap the container width (ch units) and set leading.
Source: leo-design-review checklist.

## TYPE-004 Minimum size on phone boards
Rule: no text is under 12px on a 390 board. Body size is not set here: DESIGN.md sets it (14px, prose at 16px `body-lg`; Jimmy's vote of 2/12, PLA-554).
Why: smaller text is unreadable and triggers zoom.
Check: R. Smallest size on 390 boards, from source or computed style, confirmed on the screenshot. The size the board renders at its own width counts; a size set only by a touch-device media query is not drawn and not scored.
Severity: P1 under 12px.
Fix: raise the size.
Source: emil-touch-and-accessibility.

## TYPE-005 Numbers align
Rule: amounts and figures in columns use tabular numerals and a consistent decimal format.
Why: unaligned figures are hard to compare.
Check: R. Look at any column of amounts.
Severity: P2.
Fix: tabular numerals; one format.
Source: DESIGN.md Typography.
