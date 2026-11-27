# UI scoring (draft weights)

U: Nielsen 10 heuristics, 0-4 each, none n/a (the real UI shows all of them); U = total / 40, as %.

C: weighted categories graded A-F, as %:

| Category | Weight |
|---|---|
| Design-rule conformance | 20 |
| Fidelity to the canvas | 15 |
| Accessibility | 15 |
| States | 12 |
| Real widths (1440, 390) | 12 |
| Real data | 10 |
| Motion | 8 |
| Performance | 8 |

Score = round(0.5 U + 0.5 C); cap 59 with any P0. Verdict as in the canvas review. Show the arithmetic. Weights are a draft; calibrate on the first pilot pages.
