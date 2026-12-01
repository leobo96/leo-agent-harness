# Screen composition and design pages

## Minimal screens
- **A screen holds only what the user needs to take the action**: inputs, the decision data, the primary CTA. No intro copy, decorative marks, summaries, charts or explainers by default.
- **Audit every element against "does it enable or confirm the action?"** Keep an exception only for a specific reason (a side effect of the action, legal text, a new concept, live feedback on a choice) and state the reason in the review reply, not on the screen. Mobile first.
- **Standing exceptions need no per-screen justification:**
  - an irreversible or money-moving action always gets a confirmation that names what changes;
  - a step that depends on an earlier step stays visible but disabled with a one-line reason;
  - a multi-part flow shows progress ("1 of 2") so the user never recalls state.

## Design and canvas pages
- **Row 1 is the happy path in flow order; each edge-case family gets its own row below, titled by the case** (more items, missing data, errors, resume). One scan of row 1 reads the whole flow, and edge cases stay findable.
- Rows scroll sideways with fixed-width screens; nav links jump to a row. Keep the row grouping in the generator script so a regroup is one edit.
