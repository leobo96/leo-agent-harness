# HIERARCHY (pilot 2, draft)

Terms: **primary** = what the plan names as the board's main action or content; with no plan, the board's main filled button, and if it has none, its title. **Primary screen** = a screen on the main path of a flow (entry, purchase, confirmation). **First view** = the top 800px of the board at its own width. **Primary-styled** = filled with the brand accent or a filled destructive color; the dimmed page behind a sheet or dialog is not part of the view. **Focal point** = the first element the eye reaches in a squint test (blur the screenshot). Judged on the board's own content; an embedded preview and unchanged existing surfaces follow the same carve-outs as TYPE-002.

## HIER-001 One focal point
Rule: each board has one focal point and it is the primary.
Why: two competitors make the user choose before acting.
Check: R. Squint test on the screenshot; name the focal point and compare with the primary.
Severity: P1 if the focal point is not the primary on a primary screen, else P2.
Fix: raise the primary, lower the rest.
Source: leo-design-review checklist 1.
Overlap: TYPE-002 (type sizes competing) and HIER-001 (focal point) can describe the same element; score it once, under HIER-001, and cite both IDs.

## HIER-002 One primary action per view
Rule: a view has one primary-styled action; other actions are visibly secondary.
Why: equal buttons turn every step into a decision.
Check: R. Count primary-styled buttons on the board (a sheet or dialog is its own view).
Severity: P2 (P1 if the two lead to different outcomes in a purchase or destructive step).
Fix: demote all but one.
Source: leo-design-review checklist 1.

## HIER-003 Purpose in three seconds
Rule: the first view of a screen says what it is and what to do, using the board's own title and primary.
Why: users scan before they read.
Check: R. Cover everything but the title, primary action and first block; the screen's purpose must still be stated.
Severity: P2.
Fix: rewrite the title or move the primary into view.
Source: leo-design-review checklist 1.

## HIER-004 Density fits the content
Rule: groups are separated by space or a rule, and no board has 8 or more groups, where a group is a block with its own purpose (a label and its field are one group).
Why: noise hides the primary.
Check: R. Count groups on the board.
Severity: P2.
Fix: merge or defer groups.
Source: leo-design-review checklist 1.

## HIER-005 Nothing unexpectedly overlaps
Rule: no element overlaps another unintentionally, and nothing the board is named for is cropped by the frame.
Why: overlap hides content and reads as a bug.
Check: R. Two frames overlapping each other on the canvas is a P2 here (a canvas layout fault, scored once per pair). Look for overlap and cropping at the board's own width, and at 390 only if a 390 board exists (else n/a). A toast placed in a corner is intentional, not overlap; content inside a scroll area with a drawn scroll affordance is not cropped. Cropping on a 390 board is graded here and only here.
Severity: P1 if it hides a control or the board's subject, else P2.
Fix: resize the frame or reflow.
Source: leo-design-review checklist 1.
