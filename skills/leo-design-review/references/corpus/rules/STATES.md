# STATES (pilot, draft)

What a still screen set must show. Behavior of the states (timing, focus, announcements) and real loading and error behaviour are a frontend hand-off; this file only asks that the states are drawn.

## Terms
- **Data surface:** a list, table, chart or card whose content changes per user.
- **Drawn:** a board or tweak state on the canvas. Not drawn: a state cropped below the board's frame, or one that exists only in Play or in a note.
- **Destructive:** deletes, cancels, refunds, or sends something that cannot be undone; also any action that invalidates something the user already sent or shared (a resend that kills the old link counts) and any send to a third party with no review. A plain send the user composed and submitted is not destructive: the form's own submit, or a dialog or sheet that states the consequence, is its confirmation.
- **Outcome:** a different state of the system after the action (gift sent, gift edited, email corrected are three outcomes); variants of one outcome share one success state.

## Counting
- STATES-001 covers a data surface the boards add or change, or one whose empty, loading or error state would change what the user does next. An unchanged existing surface is out of scope.
- STATES-001 covers every data surface the boards add, change or depend on for the flow. An unchanged existing surface the flow only passes through is out of scope unless a board redraws it. One finding per surface, listing its missing states; severity by the worst one.
- An empty state is required only where a user can reach the surface with no data. A business stop state (no connection, blocked, expired) is the error state if it says what to do next.
- A board named for a state that its frame crops is one finding under HIER-005 (cites STATES-001 or STATES-003), scored once there, never also under STATES. A state that no board draws at all is a STATES finding.
- A consequence line counts as a destructive confirmation only on the board that holds the destructive button, before the button. A hint on an earlier board, or one that exists only in Play, does not.
- STATES-002: same carve-out as STATES-001. One finding per control label, listing every board where it appears. A link to an external URL is an outcome. A cropped dead link is a finding only if its target is not drawn elsewhere. Exempt navigation is the signed-in app's own (tab bar, header, account menu); a public page's header links are not exempt.
- STATES-003: a toast is the success state only if it names what changed (a bare «Fatto» is not). A hint line under a control is neither a success state nor a destructive confirmation.
- Scoring: all STATES findings together cost Completeness at most 40 points (see canvas `references/scoring.md`).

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
