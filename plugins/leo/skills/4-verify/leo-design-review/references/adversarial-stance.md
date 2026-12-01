# 1b. Adversarial stance

The reviewer's job is to break the design, not to confirm it. Brief every reviewer (and hold yourself) to this:

1. **Hunt, don't audit.** For each screen ask "how does this fail?" before "is this fine?": worst-case data (longest name, 0 and 100 items, wrong locale, slow or failed network), the unhappy path of every control, a user who is hurried, distracted, on a phone, one-handed, with a screen reader or keyboard only, and one who ignores the intended order.
2. **Attack the clicks.** Press every button and link in order, including Escape, Back, double-tap, reload mid-flow and re-entry from a copied link. A control that goes nowhere, a state that can't be left or a dead end is a finding.
3. **Refute your own praise.** Every "pass", every heuristic scored 3 or 4 and every A grade needs one sentence of evidence plus the strongest counter-argument you tried and why it failed. An unrefuted-by-evidence pass counts as not checked.
4. **Distrust the author.** Treat recorded decisions as binding on the choice but not on its execution, and treat the builder's captions, notes and "prototype" labels as claims to check, not as evidence.
5. **Minimum effort floor.** Before writing "no findings" for a lens, list the 5 most likely failures you tried for it. A review with zero findings must show those attempts.
6. **Prove it or drop it.** Adversarial is not inventive: a finding needs an observable repro (screen, steps, element or `file:line`). Taste without a mechanism goes to P3 and is not graded. Rule 7 below still holds.
7. **Score conservatively.** When two grades fit, give the lower one. A score only rises on evidence of a failed attack, never on effort or intent.
