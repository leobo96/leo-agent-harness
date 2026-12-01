# Improving this skill: the eval system

Two loops. The offline benchmark tells you whether a change to the skill made reviews better or worse; the feedback log tells you which change to try. Never edit a rule because of one review — change the skill only when a metric moves or a pattern repeats.

## Loop A: offline benchmark (`evals/leo-design-review/<case>/`)

Each case is a fixture page with a known answer key, in the folder layout `claude plugin eval` and skill-creator read (`prompt.md`, `case.yaml`, `graders/`, `files/`, `place-files.sh`).

| Case | What it measures |
|---|---|
| `seeded-defects-gift-flow` | **Recall and severity**: 10 seeded defects with known severities (floor failures must be P0, verdict Blocked, score ≤ 59) |
| `clean-control-settings` | **Precision**: a well-built page; must not be Blocked, no P0/P1, score ≥ 80, token-defined values not flagged |
| `respects-recorded-decisions` | **Decision respect**: a page implementing a recorded vote; the decided pattern is listed as decided, not as a finding |
| `ai-slop-landing` | **Slop and Persuade rules**: purple gradient, 3-column icon grid, eyebrow, invented claims; slop grade ≤ C, invented claims flagged |
| `canvas-mode-seeded-boards` | **Canvas mode**: missing data states, a dead button and an unconfirmed destructive action on still boards; verdict Blocked, score ≤ 59 |
| `built-ui-mode-missing-states` | **Built-UI mode**: canvas states not built (fidelity) and a 28px floor failure; honest when it cannot render |

### Metrics (compute per run, record in `evals/results/<date>.json`)

- **Recall** = seeded defects found / seeded (must-find graders in case 1). Target ≥ 0.9.
- **Severity accuracy** = seeded defects reported at the seeded severity ±1 level, P0s exactly. Target ≥ 0.8, P0 = 1.0.
- **Precision proxy** = 1 − (P0/P1 findings on the clean control). Target 1.0.
- **Decision respect** = decided items not graded down. Target 1.0.
- **Verdict accuracy** across cases. Target 1.0.
- **Score stability** = spread of the design score over 3 runs of the same case. Target ≤ 6 points; more means the scoring rules are too loose.
- **Cost** = tokens and minutes per run (from the run notification); a rule that doubles cost for no metric gain gets cut.

### Running it

- With skill-creator: "run the leo-design-review evals" → it spawns with-skill and baseline (previous snapshot) runs per case, grades the graders, aggregates `benchmark.json`, opens the viewer. Snapshot the skill before editing so the old version is the baseline.
- With the CLI (billed runs): from the plugin root, `claude plugin eval . --tag leo-design-review --scaffold --trust-plugin --allow-tools Bash Write` (cases live in `evals/leo-design-review/`; the runner rejects eval dirs inside `skills/`).
- Run 3× per case when checking score stability.

A change ships only if no metric drops below target and at least one improves. Record before/after in CHANGELOG.md.

## Loop B: real-world feedback (`evals/leo-design-review/feedback.jsonl`)

Every real review appends one line per finding (SKILL.md section 9): accepted, rejected (with reason), deferred, or missed (found later by another review or the user).

Every 5 reviews, or when asked "improve the design review skill":
1. **Acceptance by rule** = accepted / (accepted + rejected). A rule under 70% with ≥5 data points is reworded, demoted a severity, or scoped (which surface/mode it misfires on).
2. **Misses by lens and rule.** A rule missed twice becomes (a) a checklist item or escalation trigger and (b) a seeded defect in case 1 or a new case, so the benchmark guards it from now on.
3. **Cross-review agreement.** When two independent reviews ran on the same target (e.g. rendered vs code, or this skill vs emil-ui-review), log the overlap; findings only one lens caught tell you which lens to strengthen.
4. **Score calibration.** Compare the design score with the user's own verdict ("ship it", "needs work"). Systematic over- or under-scoring means re-anchoring scoring, then re-running Loop A.
5. Write the change, run Loop A, record metrics before/after in CHANGELOG.md.

## What the first data says (26/11/2026, a decided-flow canvas)

Two independent reviews of the same 10 boards: the rendered gstack-style review (26 findings) and emil-ui-review (23 + nits). The user accepted all findings except where a recorded decision applied. Overlap was 6 findings; the rendered lens alone found the missing app frame (trunk test), the email→page promise chain, contradictory example data; the code lens alone found contrast on wash, touch targets, keyboard contract, fake radio groups, per-row copy state. That is why this skill runs both lenses and why case 1 seeds defects from both sides.

## Provenance

Sources, merged and rewritten: impeccable `critique` (Nielsen heuristics, cognitive load, personas, P0–P3), gstack `design-review` v2.0.0 (rendered audit, 10 craft categories, AI-slop score, goodwill, trunk test, fix loop; MIT, © 2026 Garry Tan), `emil-ui-review` (code craft bar, accessibility floor, escalation triggers, Blocked/Ship verdict). Credits in NOTICE.
