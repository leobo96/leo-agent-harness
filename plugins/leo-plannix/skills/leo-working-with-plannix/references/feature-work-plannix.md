# Feature work on Plannix

Values for `leo-feature-strategy` and `leo-feature-ops` beyond the keys in `plannix-keys`.

- Page text and issue text are Italian; the skills are English.
- Domain rules to respect: Helix manages subscriptions only (cycles, billing state, active or ex status); product data and internal views live in the module and `plannix-internal-web`.
- Marketing interview prompt: before pasting it, fill the product-context lines with the Plannix business description: an Italian financial-planning service with the Smart and One base plans, Premium, Business, Rendix and Private (with advice), and the Roadmap (a one-off product: questionnaire, advisor plan, video call).
- UI work after the spec goes through `px-brief-ui`, `px-ui-decision` and `px-ui-done`; tracking through `leo-tracking-audit` (see `tracking-plannix`); release through `leo-ship` and `leo-promote`.
- Milestone 3 (Design) is "every user-visible choice voted through `px-ui-decision`" and the prototype loop is `leo-px-prototype-with-votes`.
- Never touch Belfort or Helix projects beyond a label (Type, Area, Execution, Valore).
