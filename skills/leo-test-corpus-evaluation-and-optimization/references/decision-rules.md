# Decision rules agreed with the user

Moved out of `SKILL.md` unchanged to keep the always-read body short.

- **Every listed test is in scope** (core and extra), unless its claim moves to a lower layer.
- **Critical tests may be changed, split or moved under the product owner's delegation.** `@critical` stays on the test that carries the critical claim. Plannix: critical specs are `*.t0.spec.ts`, and the commit says "PO delegation (Leo)".
- **No new component tests.** Component-class claims stay in place (in `cosmetic`) and are listed.
- **Unit moves need a seam.** Move a claim to vitest only when a pure function exists or can be extracted, red-first: break the source value, show the failure, restore it. With no seam, leave the test in place and list it.
- **Classify before splitting, and split once.** A split produces parts that are already classified, so no second re-bucketing is needed.
- **Score by reading, always.** When the user says "score yourself", the main session reads; it never shortcuts with a script.
- **Agents:**
  - Ask the budget once per plan: best configuration, safe 1, full, or none.
  - Follow a "no subagents for edits" or "re-enable subagents" switch until the user says otherwise.
  - Edits run in parallel only on disjoint files.
- **No Playwright by coders, and no validation per partial pass** ("complete all, then check together").
- **Apply a decided organization end to end** (moves, manifest, references) rather than documenting a target ("apply, understand my intentions").
- **Rescore only when the plan says so** or the user asks ("don't rescore until I say"). Never rescore unchanged specs.
- **E2E is advisory today.** This work exists to make core a real gate later; never propose turning it into a gate inside the pass.
