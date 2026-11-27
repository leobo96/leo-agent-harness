---
name: leo-design-ui-review
description: Use when reviewing an implemented UI (real page, real data) for design quality and a score - fidelity to the canvas, design rules on the real UI, and the frontend build rules; replaces leo-reviewer's UI checks, leo-px-fe-audit and px-ui-done for UI diffs.
---

# UI review (implemented UI)

Independent of the builder and of the canvas review. Method and severities from `leo-design-review`. Read `leo-design-corpus`.

## Setup
1. Read the project's DESIGN.md rules in full, the canvas, the plan's hand-off list and the recorded conflict answers.
2. Render the real page in context at 1440 and 390 with realistic data. Needs a browser driver; without one, say the review is not rendered and stop short of a score.
3. Resolved-conflict decisions go under "Decided, not graded down". Two rules that seem to clash: `corpus-conflict`, never scored.

## Checks
1. **Fidelity to the canvas**: every screen and state built; list deviations.
2. **Design rules** from the corpus, on the real UI.
3. **Build rules** from the frontend skills (`leo-react-components`, `leo-react-query-and-forms`, `leo-storybook-and-i18n`, `leo-testing`, the emil implementation skills): motion, keyboard, focus, screen-reader names, real touch, performance, real loading and error states.

Floor (any failure is P0): the real task completes, keyboard reaches and operates every control, visible focus, screen-reader names, reduced motion respected, contrast and touch size on the real page.

Every finding: rule ID and its owning skill, element, evidence, fix, confidence. Never edits.

## Replaces (to map before retiring)
The UI parts of `leo-reviewer`, `leo-px-fe-audit` and `px-ui-done`. Until the mapping is done and each check has a home here, keep running them; `leo-reviewer` stays for backend and non-UI diffs.

## Score
See `reference/scoring.md`. Baseline file: `design-baseline.json` with `"reviewer": "ui"`. Not comparable with canvas scores.
