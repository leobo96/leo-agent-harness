# Canvas scoring (draft weights)

U: Nielsen 10 heuristics, 0-4 each, n/a allowed for what a still canvas cannot show; U = total / applicable max, as %.

C: weighted categories graded A-F (P0/P1 drop a letter, P2 half), as %:

| Category | Weight |
|---|---|
| Hierarchy | 15 |
| Completeness and flow | 15 |
| Consistency | 14 |
| Typography | 12 |
| Spacing | 12 |
| Content | 12 |
| Color | 10 |
| AI slop | 5 |
| Phone boards | 5 |

Score = round(0.5 U + 0.5 C); cap 59 with any P0. Verdict: Blocked (P0), Approve with changes (P1 or score under 85), Ship it. Show the arithmetic. Weights are a draft to calibrate against the Schermate baselines (84, 59, 81, 80, 80).
