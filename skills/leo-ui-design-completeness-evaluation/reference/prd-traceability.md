# Using the PRD as the completeness source

The PRD lists what must exist; the design is the evidence. Trace top-down.

## Extract rows (ledger A)

From the PRD, take one row for each of:

1. **Functional requirement** (R1, R2… or numbered sections). Split a requirement with several conditions into one row per condition; "partial" must say which condition is missing.
2. **Status enum value.** A requirement like "states: to assign, scheduled, sent, redeemed, expired" becomes one row per value.
3. **Edge-case / rules table row** ("friend already a customer → redemption blocked"). Each needs a screen or state showing the outcome to the person it affects.
4. **Message** (emails, toasts, notifications T1…Tn): its existence, and every link inside it landing on a drawn screen.
5. **Actor journey step** from the user-flow section (buyer, recipient, internal team). Steps owned by back-office or by email only can be `n/a (no app UI)` but say who sees the outcome.
6. **Entry points and deadlines** (sale window, assignment deadline, expiry): before / during / after states.
7. **User stories**: check each story's "so that" is visible somewhere, not only its "I want".

Skip: metrics, risks, dependencies, internal tooling, unless the PRD says the user sees them.

## Classify

| Status | Meaning |
|---|---|
| covered | A drawn screen/state shows it; cite board + Tweak/click path |
| partial | Some conditions shown; name the missing one |
| missing | Searched every in-scope board and state, not found |
| n/a | Not a UI concern (backend rule, data retention, tracking); one-line reason |
| decided | A recorded decision moved it out of this design (later phase, other canvas, copy owner) |
| out of page | Drawn on another page of the same canvas; cite it, don't count as missing |

## Decisions and drift

- Read every recorded decision before grading. A decision that changes a requirement updates the row's expectation; cite its ID.
- When the PRD text and a decision disagree, or a canvas note says a decision is open that the PRD marks decided, record **drift** with both quotes. Drift is a documentation fix, not a design gap, unless the design followed the stale side.
- Open decisions are not gaps in the design: list the rows they block.

## Gap classes (borrowed from PRD-vs-delivery reviews)

- **Omission**: the requirement is clear and has no screen. Fix: add the screen/state.
- **Reasoned change**: the design does it differently and a decision or constraint backs it. Keep; sync the PRD.
- **Needs a decision**: the design differs and nothing records why, or adding the state needs a product choice. Prepare 2-3 options for the PM.
