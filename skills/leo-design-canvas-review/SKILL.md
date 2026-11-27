---
name: leo-design-canvas-review
description: Use when reviewing still screens on a design canvas, prototype or Figma flow for design quality and a score - independent adversarial review against the design corpus; not for built UI (use leo-design-ui-review).
---

# Canvas review (still screens)

Method and severities come from `leo-design-review` (P0-P3, evidence, merged findings, adversarial stance). This skill fixes the rules it applies and its own score. Read `leo-design-corpus`.

## Independence
Run in a fresh subagent that saw none of the design work. Brief it with the target, the plan and recorded conflict answers, and the report directory. Never pass your own findings.

## Setup
1. Read the project's DESIGN.md rules in full and the plan.
2. Resolved-conflict decisions are reported under "Decided, not graded down" and checked against their own text. An unrecorded deviation from DESIGN.md is a finding.
3. Two rules that seem to clash: `corpus-conflict`, scored for neither. Never a design finding.

## Order
Product index and decisions -> design floor -> design rules (cite rule IDs) -> usability heuristics (Nielsen, with n/a for what a still canvas cannot show) -> score.

Design floor: task completion across screens, touch-target size (the size drawn at the board's own width: a target that is 44px only under a touch-screen media query is not drawn and does not pass; decided 27/11), contrast, labels, destructive confirmation drawn (destructive as defined in `leo-design-corpus/rules/STATES.md`: a resend that invalidates the old link counts). Any failure is P0.

Render: open and look at every board you score; size, line length and contrast are measured: from the board's source or computed style, confirmed against the screenshot. Where a board loads in a cross-origin frame and the browser cannot read it, use the source and say so; never estimate by eye alone. A board you could not render is listed as not rendered and its measured rules are n/a.

Every finding: rule ID, board and element or screenshot, fix, confidence. Never edits.

## Score
See `reference/scoring.md`. Score = round(0.5 U + 0.5 C), capped at 59 with any P0. Not comparable with `leo-design-ui-review` scores.

Baseline file: `design-baseline.json` with `"reviewer": "canvas"`. Stability target: spread of 6 points or less over repeated independent runs.
