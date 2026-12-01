# Completeness checklist

Industry baseline for screen completeness, merged from the state lists in common design-handoff and design-QA practice (see NOTICE.md). Use §1 as the columns of ledger C and §2-§6 as questions per screen and per action.

## 0. Standards behind the checklist

Cite these when a finding needs authority:

| Standard | Covers |
|---|---|
| Nielsen heuristic 1, visibility of system status | Loading, busy, success, status values, toasts |
| Nielsen heuristic 3, user control and freedom | Undo, cancel, back, close |
| Nielsen heuristic 5, error prevention | Confirms before irreversible or money-moving actions, constraints on input |
| Nielsen heuristic 9, help users recognize, diagnose and recover from errors | Error states with cause and recovery |
| WCAG 2.2 SC 3.3.1 Error Identification, 3.3.3 Error Suggestion | Validation states name the field and the fix |
| WCAG 2.2 SC 3.3.4 Error Prevention (Legal, Financial, Data) | Payment, refund, data submission: reversible, checked or confirmed |
| WCAG 2.2 SC 4.1.3 Status Messages | Toasts and inline confirmations announced without moving focus |

## 1. States every data screen may need (ledger C columns)

| State | Ask | Usually n/a when |
|---|---|---|
| First use | What does someone see before they have anything here? | The screen is only reachable after data exists |
| Empty | List, search or filter with nothing to show. Empty-by-filter is different from empty-by-nature: it says so and offers to clear | No list or query |
| Loading | First load, and reload of part of the screen. Placeholders shaped like content; long tasks show progress | Static content |
| Partial | Some data loaded, some failed | One request only |
| Error | Request fails or times out: plain cause, what to do, a retry/edit/contact action, input kept | No server call |
| Offline / slow | No connection, or a 10-second response | Prototype medium: mark as build acceptance criterion |
| Validation | Wrong, missing, too long, wrong format input; message next to the field, shown on submit | No input |
| Permission / eligibility | User not allowed, wrong plan, wrong role, ineligible, expired, already used. Explains why and what to do | Everyone may act |
| Success | The action worked: in-place confirmation, the item appears, the next step is visible | No action |
| Busy action | While the action runs: button shows progress, can't be sent twice | Instant local action |
| Edge content | Long and short names, long emails, missing optional fields, zero, one, many, huge numbers (the worst-case data reference listed in `SKILL.md`) | Never: always check |
| Lifecycle / status values | Every value of every status enum the screen can show (scheduled, sent, expired, cancelled, refunded…) | No status |
| Time-bound | Before a window opens, during, last day, after it closes; deadlines passed | No dates |
| Returning user | Second visit, after logout/login, after the flow was abandoned halfway, deep link opened later | One-shot screen |

## 2. Per action: "what happens when it is clicked"

For every button, link and menu item:

1. **Destination**: which screen or state? Does it exist?
2. **While running**: busy state, double-submit protection.
3. **Success**: what changes on screen, what message, where focus goes, what the next action is.
4. **Failure**: what the user sees, what is kept, how to retry.
5. **Undo / back**: cancel before, undo after (or a confirm for irreversible and money-moving actions), the way back to where they came from.
6. **Label promise**: does the result match the verb on the button?
7. **Side effects the user should know about**: emails sent to someone else, links invalidated, money moved. Are they stated before the click?

## 3. Flows

- Every flow has an entry point the user can actually find (menu, banner, email link, deep link) and every entry point lands on a drawn screen.
- Every flow has an end: a success state and a next step, never a dead end.
- Every branch in the flow diagram (eligible / ineligible, paid / failed, accepted / rejected) has its screen.
- Abandon and resume: what happens if the user leaves halfway and comes back (via the same link, a new session, another device).
- Cross-actor flows: when actor A does something, what does actor B see (email, notification, status change), and vice versa.
- Messages (emails, notifications) referenced by the flow exist, and every link inside them lands on a drawn screen.

## 4. Consistency across screens

- The same action (refund, edit, copy, delete) lives in the same place and looks the same on every screen that shows the same object.
- The same object shows the same fields and status names everywhere.
- Example data agrees across screens (same names, dates that make sense in sequence).

## 5. Responsive and access baseline (completeness only)

- Every screen has a phone-width version, or is declared fluid and checked at 390 px.
- Overlays (sheet, dialog, menu) have a close control and Escape; focus returns to the trigger.
- Icon-only controls have labels. Status is not shown by colour alone.

## 6. Copy completeness

- No placeholder copy left where final copy is required ("Testo da scrivere", lorem ipsum, xxx) unless a decision assigns it to someone with a date.
- Error and refusal messages exist for every refusal reason, not one generic message for all.
- Legal and consent text exists where data about third parties is entered or emailed.
