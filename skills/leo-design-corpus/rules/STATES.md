# STATES (pilot, draft)

What a still screen set must show. Behavior of the states (timing, focus, announcements) is a frontend hand-off.

## STATES-001 Every data surface has its empty, loading and error state drawn
Rule: a list, table, chart or card fed by data has a board or tweak for empty, loading and error.
Why: these are the states users meet first and most often.
Check: C. For each data surface, find the three states on the canvas.
Severity: P1 (P0 if the error blocks the primary task and has no way out).
Fix: add the missing state with copy and a next step.
Source: leo-ui-design-completeness-evaluation.

## STATES-002 Every control leads somewhere drawn
Rule: every button, link and menu item has a target screen or an outcome on the canvas.
Why: a control that leads nowhere is a broken promise.
Check: C. Click-path walk: each control resolves to a board or a stated outcome.
Severity: P1.
Fix: draw the target or mark the control out of scope in a note.
Source: leo-ui-design-completeness-evaluation.

## STATES-003 Success and destructive confirmation are drawn
Rule: a completed action shows its success state, and a destructive action shows its confirmation with the consequence stated.
Why: users need proof of the result and a chance to stop.
Check: C. Find both for each flow's last and riskiest step.
Severity: P0 for an unconfirmed destructive action, P1 for missing success.
Fix: add the screen.
Source: leo-ux-principles.

## STATES-004 Every PRD rule has a screen
Rule: each requirement and edge case in the PRD maps to a screen or state; the mapping is listed.
Why: an unmapped rule is built from guesswork.
Check: C. Requirement-to-board table, no empty cell.
Severity: P1.
Fix: add the board or record the decision not to.
Source: leo-ui-design-completeness-evaluation.

## STATES-005 Permission and edge states
Rule: where roles, limits, expiry or offline change what a user sees, each variant is drawn.
Why: edge states carry the support tickets.
Check: C. List the variants in the PRD; find each.
Severity: P1.
Fix: add the variant.
Source: leo-ui-design-completeness-evaluation.
