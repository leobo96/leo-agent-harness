# STATES (pilot, draft)

Counting: STATES-001 applies to every data surface the boards add, change or depend on for the flow; an unchanged existing surface (for example Home cards the flow only passes through) is out of scope unless a board redraws it. Only boards and tweak states on the canvas count as drawn, and a state cropped below the board's frame is not drawn (a board named for a cropped state gets a STATES-001 or STATES-003 finding for that state; a cropped dead link is a STATES-002 finding only if its target is not drawn elsewhere); a state that exists only in Play or in a note does not. One finding per surface, listing the missing states in it; severity by the worst missing state. For scoring, all STATES-001 findings together cost Completeness at most 40 points, so a long list of missing states does not alone zero the category. The cap covers all STATES-001, STATES-002 and STATES-003 findings together, not only STATES-001. A link to an external URL counts as an outcome. A success state is needed once per distinct outcome, meaning a different state of the system after the action (gift sent, gift edited and email corrected are three outcomes); variants of the same outcome share one; a hint line under a control is not a confirmation, a dialog or sheet is. A toast counts as the success state only if it names the outcome (what changed); a bare «Fatto» does not. An empty state is required only where a user can reach the surface with no data; a surface reached only after purchase needs none. A business stop state (no connection, blocked, expired) counts as the error state when it says what to do next. STATES-002 has the same carve-out as STATES-001: controls of an existing surface a board only passes through are out of scope unless the board redraws it. STATES-002 groups dead controls by destination: one finding per control label, listing every board where it appears. STATES-002 exempt navigation is the signed-in app's own (tab bar, header, account menu); a public page's header links are not exempt.

Terms: **data surface** = a list, table, chart or card whose content changes per user. **Destructive** = deletes, cancels, refunds, or sends something that cannot be undone (a plain send the user composed and submitted is not destructive: the form's own submit is its confirmation, and so is a dialog or sheet that states the consequence before the action; a resend, a send to a third party with no review, or an action that replaces something already sent is), and any action that invalidates something the user already sent or shared (a resend that kills the old link counts). Real loading and error behaviour is a frontend matter; this file only asks that the states are drawn.

What a still screen set must show. Behavior of the states (timing, focus, announcements) is a frontend hand-off.

## STATES-001 Every data surface has its empty, loading and error state drawn
Rule: a list, table, chart or card fed by data has a board or tweak for empty, loading and error.
Why: these are the states users meet first and most often.
Check: C. For each data surface, find the three states on the canvas.
Severity: P1. An error that blocks the primary task with no way out is the floor's task-completion P0, listed there and not scored twice.
Fix: add the missing state with copy and a next step.
Source: leo-ui-design-completeness-evaluation.

## STATES-002 Every control leads somewhere drawn
Rule: every button, link and menu item has a target screen or an outcome on the canvas, or a visible «Prototipo» note. The app's existing navigation (tab bar, header, account menu) is exempt.
Why: a control that leads nowhere is a broken promise.
Check: C. Click-path walk: each control resolves to a board or a stated outcome.
Severity: P1.
Fix: draw the target or mark the control out of scope in a note.
Source: leo-ui-design-completeness-evaluation.

## STATES-003 Success and destructive confirmation are drawn
Rule: a completed action shows its success state, and a destructive action shows its confirmation with the consequence stated.
Why: users need proof of the result and a chance to stop.
Check: C. Find both for each flow's last and riskiest step.
Severity: P1 for a missing success state. A missing destructive confirmation is the floor's P0 and is listed there, not scored twice.
Fix: add the screen.
Source: leo-ux-principles.

## STATES-004 Every PRD rule has a screen
Rule: each requirement and edge case in the PRD maps to a screen or state; the mapping is listed.
Why: an unmapped rule is built from guesswork.
Check: C. Requirement-to-board table, no empty cell. No PRD: n/a, and the review header says so.
Severity: P1.
Fix: add the board or record the decision not to.
Source: leo-ui-design-completeness-evaluation.

## STATES-005 Permission and edge states
Rule: where roles, limits, expiry or offline change what a user sees, each variant is drawn.
Why: edge states carry the support tickets.
Check: C. List the variants in the PRD; find each. No PRD: n/a, and the review header says so.
Severity: P1.
Fix: add the variant.
Source: leo-ui-design-completeness-evaluation.
