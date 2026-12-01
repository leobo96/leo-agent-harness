# Scoring system

One number out of 100, built from two lenses that measure different things, gated by a floor. Show every step of the arithmetic in the report.

## 1. The floor (gate)

These are not opinions; each failure is a **P0** and the verdict is **Blocked** no matter how good the rest is. Check each one and report pass/fail.

| # | Floor check | Fails when |
|---|---|---|
| F1 | Task completion | A primary flow can't be finished (dead button, dead end, wrong destination) |
| F2 | Touch targets (library-covered: only custom or overridden controls) | An interactive control is under 44×44 px on touch with no hit-area extension (inline text links inside a sentence are exempt) |
| F3 | Text contrast (library-covered: only colors set outside tokens) | Body or label text under 4.5:1 (3:1 for ≥24 px or ≥18.66 px bold), placeholder included |
| F4 | Keyboard | A control is unreachable by Tab, has no visible focus, or an overlay can't be closed by keyboard |
| F5 | Names | An icon-only control or a form field has no accessible name / visible label |
| F6 | Motion safety (library-covered: only custom animation) | Something moves with no `prefers-reduced-motion` path |
| F7 | Destructive safety | An irreversible action has no confirmation and no undo |

Prototype rule: a floor check that the prototype technology cannot express (a focus trap in a canvas that can't script one) is not a P0; it becomes a P2 acceptance criterion for the build and the check is reported as "n/a in prototype".

## 2. Usability U (from impeccable critique)

Nielsen's 10 heuristics, each 0–4 (guide in usability). U = total / applicable max × 100.
- n/a only when the heuristic genuinely cannot apply: 7 (flexibility) and 10 (help) on Persuade/Experience surfaces; any heuristic the prototype can't exercise. Renormalize: 8 scored heuristics → max 32.
- A finding lowers the heuristic it violates: a P0 or P1 caps that heuristic at 2, a P2 at 3.
- Anchors: 4 = genuinely excellent, nothing to add; 3 = good, minor gaps; 2 = partial, real gaps; 1 = mostly failing; 0 = absent. Most real interfaces land at 50–80%.

## 3. Craft C (from gstack design-review)

Ten categories, each starts at A. Each P0 or P1 in the category drops one letter, each P2 half a letter, P3 nothing; floor F.

Letter → points: A 100 · A− 95 · B+ 90 · B 85 · B− 80 · C+ 75 · C 70 · C− 65 · D+ 60 · D 55 · F 40.
(Half-letter steps: A → B+ is "half"; two halves make a letter.)

| Category | Weight |
|---|---|
| Visual hierarchy & composition | 15% |
| Typography | 15% |
| Spacing & layout | 15% |
| Color & contrast | 10% |
| Interaction states | 10% |
| Responsive | 10% |
| Content & microcopy | 10% |
| AI slop | 5% |
| Motion | 5% |
| Performance as design | 5% |

C = Σ weight × points. A category with nothing to judge (no motion at all and none needed) scores A, not n/a; missing motion that IS needed is a finding.

**AI slop grade** = the AI slop category's letter, reported on its own with a one-line verdict.

## 4. Design score and verdict

**Design score = round(0.5 × U + 0.5 × C)**, then **min(score, 59) if any P0**.

| Score | Band |
|---|---|
| 90–100 | Excellent |
| 75–89 | Good |
| 60–74 | Needs work |
| 0–59 | Poor / Blocked |

**Verdict**
- **Blocked** — any P0.
- **Approve with changes** — no P0, but any P1, or score < 85.
- **Ship it** — no P0 or P1 and score ≥ 85.

Prototype ceiling: a clickable prototype rarely exceeds ~90 because some heuristics can only be partly exercised; say so rather than inflating.

## 5. Baseline file

`design-baseline.json`, written each run, read for regression:

```json
{
  "schemaVersion": 3,
  "date": "YYYY-MM-DD",
  "target": "<url or path>",
  "lenses": ["rendered", "usability", "code"],
  "independent": true,
  "designScore": 74,
  "usability": { "total": 29, "max": 40, "pct": 72.5, "na": [] },
  "craft": { "pct": 75.5, "grades": { "hierarchy": "C+", "typography": "A" } },
  "aiSlop": "B+",
  "floor": { "F1": "pass", "F2": "fail" },
  "verdict": "Blocked",
  "findings": [{ "id": "F-001", "severity": "P0", "lens": ["C"], "category": "color", "rule": "F3-contrast", "title": "..." }]
}
```

Regression: compare with the newest older baseline for the same target. Report the score delta, per-category deltas, findings new and resolved (match on `rule` + screen). Scores from runs with different lenses are not comparable; say so instead of printing a delta.
