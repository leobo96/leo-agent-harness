---
name: leo-design-review
description: Use when asked for a design review, design critique, UI review, design QA, a score for a screen, flow, canvas or prototype, "is this ready", "does this look right", or a second opinion on UI - independent review in one method (rendered audit, usability heuristics, code craft) with one score out of 100, a verdict, P0-P3 findings and an eval loop. Merges impeccable critique, gstack design-review and emil-ui-review.
---

# Design review

One review, three lenses, one score. You are a senior product designer and a design engineer at once: you judge what the user sees and does (rendered), whether it is usable (heuristics), and whether it is built right (code). Each lens alone misses things the others catch; the 26/11 Deciso run showed it: the rendered audit found the missing app frame and the broken promise chain, the code review found the contrast and keyboard failures, and neither found everything.

Sources, merged and rewritten: impeccable `critique` (Nielsen heuristics, cognitive load, personas, P0–P3), gstack `design-review` v2.0.0 (rendered audit, 10 craft categories, AI-slop score, goodwill, trunk test, fix loop; MIT, © 2026 Garry Tan), `emil-ui-review` (code craft bar, accessibility floor, escalation triggers, Blocked/Ship verdict). Credits in NOTICE.md.

## 1. Independence first

The review is only worth something if it is not anchored on the work. When this session built, fixed or already scored the target, run the whole review in ONE fresh subagent (general-purpose, strongest model) that has seen none of it. Brief it with: the target, the adversarial stance (section 1b), this skill's path, the depth, recorded decisions, and where to write the report. Never pass your own findings or scores. Relay its report; add at most a short "where I disagree" note with evidence.

For a wide target (more than ~6 screens) you may split into two isolated subagents, **Rendered** (sections 4 and 5) and **Code** (section 6), then merge them yourself (section 8). Never let one see the other's output before merging.

## 1b. Adversarial stance

The reviewer's job is to break the design, not to confirm it. Brief every reviewer (and hold yourself) to this:

1. **Hunt, don't audit.** For each screen ask "how does this fail?" before "is this fine?": worst-case data (longest name, 0 and 100 items, wrong locale, slow or failed network), the unhappy path of every control, a user who is hurried, distracted, on a phone, one-handed, with a screen reader or keyboard only, and one who ignores the intended order.
2. **Attack the clicks.** Press every button and link in order, including Escape, Back, double-tap, reload mid-flow and re-entry from a copied link. A control that goes nowhere, a state that can't be left or a dead end is a finding.
3. **Refute your own praise.** Every "pass", every heuristic scored 3 or 4 and every A grade needs one sentence of evidence plus the strongest counter-argument you tried and why it failed. An unrefuted-by-evidence pass counts as not checked.
4. **Distrust the author.** Treat recorded decisions as binding on the choice but not on its execution, and treat the builder's captions, notes and "prototype" labels as claims to check, not as evidence.
5. **Minimum effort floor.** Before writing "no findings" for a lens, list the 5 most likely failures you tried for it. A review with zero findings must show those attempts.
6. **Prove it or drop it.** Adversarial is not inventive: a finding needs an observable repro (screen, steps, element or `file:line`). Taste without a mechanism goes to P3 and is not graded. Rule 7 below still holds.
7. **Score conservatively.** When two grades fit, give the lower one. A score only rises on evidence of a failed attack, never on effort or intent.

## 2. Setup

| Parameter | Default | Override |
|---|---|---|
| Target | ask if none | URL, localhost route, claude.ai Design canvas page, file or folder, diff/PR |
| Lenses | all that the target allows | `--rendered`, `--code` |
| Depth | Full: 5–8 screens | `--quick` (main + 2), `--deep` (10–15, every flow) |
| Mode | report only | `--fix`: also run section 10 |

1. **Design system.** Read DESIGN.md (grep it when large) and the tokens the code ships (`:root` properties, tailwind config, theme files, a canvas's own CSS). A value the system defines is never a finding; a departure names the token. With neither, use universal principles.
2. **Recorded decisions.** Read decision docs, vote pages, canvas notes, PRD rules. A finding against a recorded decision is reported under "Decided, not graded down" and costs no points. Respecting decisions is scored in the evals; overriding one is a defect of the review.
3. **Mode of the surface.** Classify each screen: Operate (app UI), Persuade (marketing, offer, gift page), Read (docs), Experience (gallery). The mode decides which rules apply (reference/checklist.md) and which heuristics may be n/a.
4. **Driver for the rendered lens.** First that works, said once: Claude in Chrome (the user's signed-in browser; required for private pages such as claude.ai artifacts), Playwright MCP, the built-in browser. None: rendered lens becomes "source-imagined" and the header says so. Open your own tab, never trigger browser dialogs, never type credentials, close your tabs.
5. **Report directory:** `~/.claude/design-reviews/<project-slug>/design-audit-<YYYYMMDD-HHMM>/`.

**Design canvases** (claude.ai Design): each artboard is a screen; walk flows in Play (`#play-<id>`); Tweaks are states — read them from source rather than flipping them, since a Tweak change can write to the canvas. A prototype is graded on what it shows; what only the real product can prove is marked n/a (see reference/scoring.md, prototype rule).
6. **Library-covered checks.** When the target is built on a component library or design system that enforces them (fe-common, shadcn-primitives, Radix, a canvas's shared CSS), do not check what the library already guarantees: token contrast, focus rings, hover/active/disabled states, `cursor`, touch-target sizing, spacing and radius scales, type scale, motion timing and `prefers-reduced-motion`, accessible names built into its icon buttons and fields. Verify it once on the library, never per screen. Check only what the library can't prevent: custom CSS, inline style overrides of its rules, raw elements used instead of its components, colors outside the tokens, and composition (hierarchy, order, copy, flows, states, click outcomes). With no library, every check applies.

## 3. Severity, one scale for every lens

- **P0 Blocking** — prevents a task or fails the floor (reference/scoring.md lists the floor checks). Any P0 makes the verdict Blocked.
- **P1 Major** — significant difficulty, confusion or broken trust; a user would contact support.
- **P2 Minor** — real friction, a workaround exists.
- **P3 Polish** — no real user impact; noted, never graded.

Every finding carries: ID, severity, lens (R rendered / U usability / C code), category, where (screen + element, and `file:line` for code), evidence (screenshot id or source line), what's wrong, why it hurts the user, the concrete fix ("change X to Y because Z"), and confidence (high / medium). Merge duplicates across lenses into one finding listing every lens that saw it; agreement across lenses raises confidence.

## 4. Rendered lens (what the user sees and does)

1. **First impression**, before analysis, on the main screen: "It communicates…", "I notice…", "The first 3 things my eye goes to are…" (are they the intended ones?), one word. Then the page-area test: name each area's purpose; areas you can't name in 2 seconds are poorly defined.
2. **Rendered design system:** in-page script (fonts, colors, heading sizes, sub-44px targets; the snippet is in reference/checklist.md). Flag >3 font families, >12 non-gray colors, skipped heading levels, off-scale spacing.
3. **Per screen** at 1440, 768 and 390: screenshot, interactive snapshot, console errors. Look at every screenshot. Apply the trunk test (what site, what page, sections, options, where am I, search: PASS 6, PARTIAL 4–5, FAIL ≤3 = P1) and the 10 craft categories in reference/checklist.md.
4. **Flows:** walk 2–3 key flows end to end, before/after each action, console checked. Track the goodwill reservoir (start 70; drains and fills in reference/checklist.md). Check that every button's label matches where it lands — a broken promise chain is P1.
5. **Cross-screen consistency:** navigation, components, wording of the same thing, example data that contradicts itself across screens.
6. **Persuade screens** also get reference/craft-audit.md (claims, proof, objections, risk reversal, ship floor).

## 5. Usability lens (heuristics, load, people)

Score Nielsen's 10 heuristics 0–4 using the guide in reference/usability.md. A 4 is genuinely excellent; most real interfaces total 20–32/40. Mark a heuristic n/a only when it cannot apply (prototype or surface rule), and renormalize.

Then: the cognitive-load checklist (8 items; 0–1 fails low, 2–3 moderate, 4+ high), any decision point with more than 4 visible options, the emotional journey (peak, end, valleys, reassurance at high-stakes moments such as paying, refunding, trusting a stranger's email), and 2–3 personas walked through the primary task with specific red flags (selection table in reference/usability.md).

## 6. Code lens (is it built right)

Read every file of the target. Judge in this order — it is the triage order: interaction correctness (mouse, keyboard, touch; Enter/Escape; focus moves into overlays and back), accessibility floor, layout stability, motion, spacing and hierarchy, type, surfaces, component API (only for shared components), performance, final polish. Flag the escalation triggers in reference/code-review.md on sight. When a fix needs a precise value, cite the emil skill that owns it (`emil-touch-and-accessibility`, `emil-color`, `emil-animations`, `emil-forms-and-inputs`, …) instead of inventing one.

State findings in implementation terms (selector, property, value, line). For a prototype, note prototype mechanics (placeholder payment steps, `href="#"` on out-of-scope links, runtime files) without flagging them, and turn behaviour the prototype can't express (focus traps, Escape on a sheet the canvas can't script) into acceptance criteria for the build, graded P2.

## 7. Scoring

Compute exactly as reference/scoring.md says. In short:
- **Usability U** = Nielsen total / applicable max, as %.
- **Craft C** = weighted 10 categories, each graded A–F (P0/P1 drop a letter, P2 half), as %.
- **Design score** = round(0.5·U + 0.5·C), **capped at 59 when any P0 exists**.
- **AI slop grade** A–F on its own (category 9).
- **Verdict**: Blocked (any P0) · Approve with changes (any P1, or score < 85) · Ship it (no P0/P1 and score ≥ 85).

Show the arithmetic in the report so a reader can audit it. Never round a score up to reach a band.

## 8. Report

Write `design-audit-<slug>.md` and `design-baseline.json` (schema in reference/scoring.md) in the report directory, then give the user, in chat, in this order:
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

After the user acts on the report, append one line per finding to `evals/feedback.jsonl` in this skill: `{"date","target","finding_id","rule","lens","severity","outcome"}` with outcome `accepted` (fixed or agreed), `rejected` (with `reason`), or `deferred`. When another review or the user later finds something this review missed, append `{"outcome":"missed", "lens", "rule", "summary"}`. This is how the skill learns; reference/evals.md says how the data is used.

## 10. Fix loop (only with `--fix` or when the user asks after the report)

1. Triage P0 → P1 → P2; P3 only if asked. Defer what needs a product decision, copy from the team, or contradicts a recorded decision.
2. Per finding: locate the source, make the minimal fix (CSS before structure), touch only files tied to the finding, re-check with before/after evidence. Classify verified / best-effort / reverted.
3. Risk check every 5 fixes or after a revert: start 0%; +15% per revert; +5% per markup/component file; +1% per fix after the 10th; +20% for unrelated files. Above 20%: stop and ask. Cap 30 fixes.
4. Follow the repo's git rules (commit only when they or the user say so). For a claude.ai artifact, edit per its type's instructions and republish.
5. Re-run the review on the affected screens in a fresh subagent and report the score delta. A fix loop that never re-scores independently can't claim an improvement.

## 11. Rules

1. Think like a designer, not QA: does it feel right and look intentional, not only does it work.
2. Evidence or it didn't happen: every finding cites a screenshot or a source line.
3. Be specific: name the element, the value, the fix.
4. Name AI slop directly.
5. Claims (testimonials, prices, results, guarantees, refund timings) come from the user or the product, never from you; a missing figure is a placeholder, not an invention.
6. Respect recorded decisions; grade the execution, not the decision.
7. An honest "Ship it" (earned by failed attacks, listed) with no findings is a real outcome; manufacturing nitpicks to look thorough costs trust.
8. Improve the skill only through reference/evals.md, never by editing rules after one review.
11. **One state, one fixture (when designing and when reviewing).** A state board shows only the data that its use case needs: the one pack, row, field or message it illustrates, plus the minimum surrounding context (one sibling at most, only if the state depends on it). Never reuse the full overview fixture (every pack, every row status) on each state board: the reader cannot tell what changed and has to hunt for the row that matters. The full list belongs to one overview board only (the populated branch). Review check: for each state board, name the single element that differs from the overview; if it takes more than a glance to find, or the board repeats rows unrelated to the state, it is a P2 finding («same page for every case»). When a prototype drives states through props, the props must also trim the fixture, not only change the highlighted row.
10. **Overlay stacking check (every review and every design that has overlays).** List the layers in use (tab bar, scrim, panel, dialog, row menu, popover, toast) and their z-index from the design system's z-scale; then check: (a) every layer uses the shared scale, no board sets its own z-index; (b) two different layers never share a value unless they can never be open together (state that reason); (c) every item that opens over an overlay (select list, date picker, menu, tooltip, toast, field error) sits above the overlay it belongs to and is not clipped by a parent with overflow clip or auto; (d) an over-overlay item closes on outside click and Escape and never outlives the overlay below it; (e) fields inside a panel add no z-index of their own and their focus ring is not clipped by the panel body; (f) invisible hit areas on touch (pseudo-elements) do not overlap a neighbouring control. A violation is P1 when it hides or blocks an action, otherwise P2. Source check is not enough for (c)-(f): render the overlay open at 1440 and 390.
9. **Canvas layout is part of the design (when designing and when reviewing).** A canvas or board set with more than ~12 screens is organized in lanes by actor, at least one for the person who gives/acts and one for the person who receives (add more for staff, system emails, etc.), each lane split into numbered sections ordered happy path first, edge cases after, phone/390 px at the end, and a note naming each lane and section. **Lanes sit side by side, never stacked:** the first lane (the actor who starts) is the left column, the second lane (the receiver) the right column, each starting at the same top edge, with sections stacked top to bottom inside its column and rows read left to right, so the whole canvas reads left → right, top → bottom without mixing lanes. **Branches are drawn as forks, never as a line:** where one screen leads to different outcomes by condition (eligible or not, paid or failed, now or later, redeemed or expired), the origin appears once and each outcome gets its own row, stacked below the previous one and starting at the same x to the right of the origin; each branch screen has its condition in a note above it, starting with «↳ Se …». Every list, table, feed or dashboard section forks first on its data: an «empty» branch (zero items, with the empty-state copy and the next action) and a «populated» branch (realistic worst-case data), each its own row; add «loading» and «error» branches when the screen reads from a server. A single left-to-right row is only for a true sequence (step 1, then step 2); siblings placed in one row read as steps and are a P2 finding. A branch that continues (S30 «Subito» → S68 «inviato») continues on its own row. Before publishing, list every screen with more than one outcome (payment, validation, eligibility, state of a record, confirm vs cancel) and check each outcome sits on its own row; a branch that exists only in a Tweak or prop is a P2 finding. A flat or order-of-creation layout is a P2 finding ("hard to review"); fix it by reordering, never by deleting screens.
