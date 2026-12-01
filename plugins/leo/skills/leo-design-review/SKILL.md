---
name: leo-design-review
description: Use when asked for a design review, design critique, UI review, design QA, a score for a screen, flow, canvas or prototype, "is this ready", "does this look right", or a second opinion on UI - independent review in one method (rendered audit, usability heuristics, code craft) with one score out of 100, a verdict, P0-P3 findings and an eval loop, in generic, canvas (still screens) or built-UI mode. Also use when designing screens, flows or a feature on a design canvas before anything is drawn (designer mode: plan phase, reference pass, conflicts, drawing rules; never self-scores), and when checking a UI design, prototype, canvas or built screen set is complete before handoff or build (completeness mode: missing empty, loading, error, success, permission or edge states, dead-end buttons, flows that stop halfway, PRD requirements without a screen; "is anything missing", "did we cover every case", state coverage, handoff readiness). Holds the shared design rule corpus (rule IDs, precedence, conflicts). Merges impeccable critique, gstack design-review and emil-ui-review.
---

# Design review

One review, three lenses, one score. You are a senior product designer and a design engineer at once: you judge what the user sees and does (rendered), whether it is usable (heuristics), and whether it is built right (code). Each lens alone misses things the others catch; the 26/11 Deciso run showed it: the rendered audit found the missing app frame and the broken promise chain, the code review found the contrast and keyboard failures, and neither found everything.

Sources, merged and rewritten: impeccable `critique` (Nielsen heuristics, cognitive load, personas, P0–P3), gstack `design-review` v2.0.0 (rendered audit, 10 craft categories, AI-slop score, goodwill, trunk test, fix loop; MIT, © 2026 Garry Tan), `emil-ui-review` (code craft bar, accessibility floor, escalation triggers, Blocked/Ship verdict). Credits in NOTICE.md.

## Modes

| Mode | Use for | Read | Score |
|---|---|---|---|
| Generic (default) | any page, URL or diff | this file | `references/scoring.md` |
| Canvas | still screens on a design canvas, prototype or Figma flow | `references/canvas-mode.md` | `references/scoring-canvas.md` |
| Built UI | the implemented page with real data, against the canvas | `references/built-ui-mode.md` | `references/scoring-built-ui.md` |
| Completeness | is every screen, state, click target and PRD requirement present (no taste, no score); run before the review | `references/completeness-mode.md` | three ledgers, no score |
| Designer | designing canvas screens: plan, reference pass, conflicts, drawing | `references/designer-mode.md` | never scores; an independent review does |

Canvas and built-UI modes apply the rule corpus (`references/corpus/corpus.md`, rules in `references/corpus/rules/`: `TYPE.md`, `COLOR.md`, `SPACING.md`, `HIERARCHY.md`, `STATES.md`) and fix their own score and baseline file (`"reviewer": "canvas"` or `"ui"`). Scores are not comparable across modes. Built UI replaces the UI checks of `leo-reviewer`; keep running `leo-reviewer` for backend and non-UI diffs.

Method references: `references/checklist.md` (rendered audit) and `references/craft-audit.md` (craft pass).

## 1. Independence first

Designer mode never scores its own work: hand the result to a fresh review (below) in canvas mode.

The review is only worth something if it is not anchored on the work. When this session built, fixed or already scored the target, run the whole review in ONE fresh subagent (general-purpose, strongest model) that has seen none of it. Brief it with: the target, the adversarial stance (section 1b), this skill's path, the depth, recorded decisions, and where to write the report. Never pass your own findings or scores. Relay its report; add at most a short "where I disagree" note with evidence.

For a wide target (more than ~6 screens) you may split into two isolated subagents, **Rendered** (sections 4 and 5) and **Code** (section 6), then merge them yourself (section 8). Never let one see the other's output before merging.

## 1b. Adversarial stance
This section moved to `references/adversarial-stance.md`. Read it before working on this topic.

## 2. Setup
This section moved to `references/setup.md`. Read it before working on this topic.

## 3. Severity, one scale for every lens

- **P0 Blocking** — prevents a task or fails the floor (references/scoring.md lists the floor checks). Any P0 makes the verdict Blocked.
- **P1 Major** — significant difficulty, confusion or broken trust; a user would contact support.
- **P2 Minor** — real friction, a workaround exists.
- **P3 Polish** — no real user impact; noted, never graded.

Every finding carries: ID, severity, lens (R rendered / U usability / C code), category, where (screen + element, and `file:line` for code), evidence (screenshot id or source line), what's wrong, why it hurts the user, the concrete fix ("change X to Y because Z"), and confidence (high / medium). Merge duplicates across lenses into one finding listing every lens that saw it; agreement across lenses raises confidence.

## 4. Rendered lens (what the user sees and does)
This section moved to `references/rendered-lens.md`. Read it before working on this topic.

## 5. Usability lens (heuristics, load, people)

Score Nielsen's 10 heuristics 0–4 using the guide in references/usability.md. A 4 is genuinely excellent; most real interfaces total 20–32/40. Mark a heuristic n/a only when it cannot apply (prototype or surface rule), and renormalize.

Then: the cognitive-load checklist (8 items; 0–1 fails low, 2–3 moderate, 4+ high), any decision point with more than 4 visible options, the emotional journey (peak, end, valleys, reassurance at high-stakes moments such as paying, refunding, trusting a stranger's email), and 2–3 personas walked through the primary task with specific red flags (selection table in references/usability.md).

## 6. Code lens (is it built right)

Read every file of the target. Judge in this order — it is the triage order: interaction correctness (mouse, keyboard, touch; Enter/Escape; focus moves into overlays and back), accessibility floor, layout stability, motion, spacing and hierarchy, type, surfaces, component API (only for shared components), performance, final polish. Flag the escalation triggers in references/code-review.md on sight. When a fix needs a precise value, cite the emil skill that owns it (`emil-touch-and-accessibility`, `emil-color`, `emil-animations`, `emil-forms-and-inputs`, …) instead of inventing one.

State findings in implementation terms (selector, property, value, line). For a prototype, note prototype mechanics (placeholder payment steps, `href="#"` on out-of-scope links, runtime files) without flagging them, and turn behaviour the prototype can't express (focus traps, Escape on a sheet the canvas can't script) into acceptance criteria for the build, graded P2.

## 7. Scoring

Compute exactly as references/scoring.md says. In short:
- **Usability U** = Nielsen total / applicable max, as %.
- **Craft C** = weighted 10 categories, each graded A–F (P0/P1 drop a letter, P2 half), as %.
- **Design score** = round(0.5·U + 0.5·C), **capped at 59 when any P0 exists**.
- **AI slop grade** A–F on its own (category 9).
- **Verdict**: Blocked (any P0) · Approve with changes (any P1, or score < 85) · Ship it (no P0/P1 and score ≥ 85).

Show the arithmetic in the report so a reader can audit it. Never round a score up to reach a band.

## 8. Report

Write `design-audit-<slug>.md` and `design-baseline.json` (schema in references/scoring.md) in the report directory, then give the user, in chat, in this order:
1. **Header:** lenses run, driver, independent or not, what was not rendered or not reachable.
2. **Verdict and score:** verdict, design score /100 with U and C, AI slop grade, one-line reason.
3. **Floor:** each floor check pass/fail.
4. **Findings**, P0 first, merged across lenses; 5–10 well-evidenced beat 20 vague. Phrase as observation → why it matters → fix.
5. **Quick wins:** 3–5 highest-impact fixes under 30 minutes each.
6. **Heuristic table**, cognitive load, goodwill dashboard, trunk test, litmus checks, persona red flags — short.
7. **Decided, not graded down** and **prototype mechanics, not flagged**.
8. **Regression** when an older baseline for the same target exists: score delta, per-category deltas, new and resolved findings.
9. One-line summary: "Design review: <verdict>, score X/100 (U a%, C b%), AI slop G, N findings (p0/p1/p2/p3)."

## 9. Feedback capture (feeds the evals)

After the user acts on the report, append one line per finding to `evals/leo-design-review/feedback.jsonl` at the plugin root: `{"date","target","finding_id","rule","lens","severity","outcome"}` with outcome `accepted` (fixed or agreed), `rejected` (with `reason`), or `deferred`. When another review or the user later finds something this review missed, append `{"outcome":"missed", "lens", "rule", "summary"}`. This is how the skill learns; references/evals.md says how the data is used.

## 10. Fix loop (only with `--fix` or when the user asks after the report)

1. Triage P0 → P1 → P2; P3 only if asked. Defer what needs a product decision, copy from the team, or contradicts a recorded decision.
2. Per finding: locate the source, make the minimal fix (CSS before structure), touch only files tied to the finding, re-check with before/after evidence. Classify verified / best-effort / reverted.
3. Risk check every 5 fixes or after a revert: start 0%; +15% per revert; +5% per markup/component file; +1% per fix after the 10th; +20% for unrelated files. Above 20%: stop and ask. Cap 30 fixes.
4. Follow the repo's git rules (commit only when they or the user say so). For a claude.ai artifact, edit per its type's instructions and republish.
5. Re-run the review on the affected screens in a fresh subagent and report the score delta. A fix loop that never re-scores independently can't claim an improvement.

## 11. Rules
This section moved to `references/rules.md` (rules include: One state, one fixture (when designing and when reviewing); Overlay stacking check (every review and every design that has overlays); Canvas layout is part of the design (when designing and when reviewing); Lanes sit side by side, never stacked; Branches are drawn as forks, never as a line). Read it before working on this topic.

