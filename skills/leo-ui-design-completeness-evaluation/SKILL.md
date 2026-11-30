---
name: leo-ui-design-completeness-evaluation
description: Use when checking whether a UI design, prototype, canvas, Figma flow or built screen set is complete before handoff or build - missing empty, loading, error, success, permission or edge states, buttons or links that lead nowhere ("what happens when this is clicked"), flows that stop halfway, or a PRD, spec or ticket whose requirements, rules and edge cases may not all have a screen. Also when asked "is anything missing", "did we cover every case", "check the design against the PRD", a design completeness audit, state coverage, or handoff readiness.
---

# UI design completeness evaluation

Answers one question: **does every screen, state and interaction the product needs exist, and does every control lead somewhere defined?** It does not judge taste, polish or craft; that is `leo-design-review` (score, heuristics, craft). Run this first, then the review: a polished design with missing states still fails at build time, where the developer invents them.

Three ledgers make the answer auditable. Every finding points to a row in one of them.

| Ledger | Rows | Answers |
|---|---|---|
| **A. Requirement traceability** | every requirement, rule, edge case, message and status in the source (PRD, spec, ticket, decisions) | Is each one visible on some screen or state? |
| **B. Interaction ledger** | every `<a>`, `<button>`, form, menu item, toggle, link in emails | What happens when it is clicked, and is that defined? |
| **C. State matrix** | every screen x the states in `reference/checklist.md` §1 | Which states are drawn, which are missing, which are n/a? |

## 1. Setup

1. **Target.** URL, claude.ai Design canvas page, Figma file, folder, or diff. For a canvas: read `project/canvas.json`, keep only the boards of the requested page (`page` key; no key = the first page). If the user's `#page-…` anchor matches no page id, say so in the header and evaluate the page they named in words.
2. **Sources of truth, in this order:** the PRD or spec (the requirements), its recorded decisions (decision tab, vote pages, canvas notes, ADRs), the design system (DESIGN.md, tokens). A decision tab that loads from a database is not in the HTML: read the database (`ArtifactData list`). No PRD: build ledger A from the flows and copy the design itself implies, and say the evaluation is PRD-less.
3. **Recorded decisions win.** A gap that a decision deliberately accepted ("out of scope", "after launch", "copy from Marketing") is reported under *Decided, not a gap* and costs nothing. A mismatch between two sources (canvas note says "open", PRD says decided; PRD path differs from the decision) is reported as **drift**, not as a design gap.
4. **Read the whole target from source** (every artboard file, every state branch, every Tweak/prop). A rendered pass (Claude in Chrome, Playwright) is optional; say which you used. Never write to the target.
5. **Report directory:** `~/.claude/design-reviews/<project-slug>/completeness-<slug>-<YYYYMMDD-HHMM>/`.

## 2. Ledger A: requirement traceability

Follow `reference/prd-traceability.md`. One row per requirement ID (R1…), per listed status (each value of a status enum is its own row), per edge-case rule, per message (email, toast, push), per actor journey. Columns: source ID · what the user must see or be able to do · board/state that shows it (with the Tweak or click path that reveals it) · **covered / partial / missing / n/a (not a UI concern) / decided**. Trace **from the source down**, never from the screens up: that is how requirements that never reached the design get found.

## 3. Ledger B: what happens when it is clicked

For every interactive element on the in-scope screens record: label · where it lives · destination or effect · class:

- **defined**: goes to a drawn screen or state, or performs a drawn effect (toast, dialog, inline change).
- **in-scope dead end**: an action the PRD or flow needs (`href="#"`, no handler, a click that changes nothing visible, a confirm with no result state). Graded.
- **prototype mechanic**: navigation outside the feature (global menu items, invoice link, logout), placeholder payment steps. Listed once, not graded.

Then check the promise chain: the label says what the destination does ("Reinvia" must show that it re-sent; "Copia link" must say it copied). A label whose destination contradicts it is a gap. For every action also ask the four follow-ups in `reference/checklist.md` §2: while it runs, when it succeeds, when it fails, how to undo or go back.

## 4. Ledger C: state matrix

For each screen, mark each state from `reference/checklist.md` §1 as drawn / missing / n/a, with a one-line reason for n/a. Use `reference/worst-case-data.md` to judge the *edge content* and *many / one / zero* rows: the design's demo data must include the realistic worst case or the row is "missing". For prototypes, loading and network-failure states may be marked **build acceptance criterion** instead of missing when the prototype medium cannot show them; list them so the build ticket carries them.

## 5. Severity

- **P0 blocks handoff**: a PRD requirement or primary-flow step with no screen; a primary action that dead-ends; a rule the UI contradicts.
- **P1**: a required state missing on a primary screen (error with no recovery, blocked/ineligible user with no explanation, irreversible action with no confirm or result); a status value never shown.
- **P2**: a secondary-path state missing, inconsistent placement of the same action across screens, demo data hiding an edge case.
- **P3**: polish-level completeness (wording of an empty state, a missing tooltip).

Every finding: ID, severity, ledger row it comes from (A-R30, B-12, C-Acquisti-error), where (board + element, `file:line` when read from source), what is missing, the user impact in one line, and the concrete addition ("add state X showing Y, reached by Z").

## 6. Report

Write `completeness-<slug>.md` (all three ledgers in full, then findings) in the report directory. In chat, in this order:

1. **Header:** target, page, sources read (PRD version, decisions count), rendered or source-only, anything unreachable.
2. **Verdict:** **Complete** (no P0/P1) · **Complete with gaps** (P1 only on secondary paths, or P2 and below) · **Incomplete** (any P0, or any P1 on a primary flow). One line with the coverage numbers: `Ledger A: x covered, y partial, z missing of N in scope`.
3. **Findings**, P0 first, at most 5 per severity in chat (the file has all).
4. **Drift** between sources, and **Decided, not a gap**.
5. **Build acceptance criteria** the prototype cannot show.
6. Next step: who closes each gap (designer, PM decision, copy from Marketing).

## 7. Rules

1. Missing beats ugly: report what is absent, not how present things look. Craft goes to `leo-design-review`.
2. Evidence: every "missing" names what you searched (board, Tweak values, click path). A state reached only through a Tweak still counts as drawn.
3. Before calling a state "missing" on a decided page, search the exploration and other pages of the same canvas or file for it. A state drawn there and dropped when the decided screen was assembled is a **regression**: report it as "port from <board>", which is cheaper than "design it".
4. Count, don't estimate: the coverage numbers in the verdict come from counting the ledger rows (a short script over the table), after splitting every status enum into one row per value.
5. Don't invent requirements. A state the PRD and the industry checklist both don't call for is not a gap; propose it as a question.
6. A gap that needs a product choice is a **decision for the PM** (with 2-3 options), not a design defect.
7. Interaction rules that decide *which* pattern to use come from the repo's UX skill (for example `leo-ux-principles`: destructive actions, empty lists, validation on submit); cite it instead of restating.
11. **State boards carry their own minimal data.** In Ledger C, each state board is marked «focused» (shows only the element of its use case plus minimal context) or «overview copy» (repeats the full fixture). Overview copies on state boards make the state hard to review: P2, fix per `leo-design-review` rule 11. Only the populated branch board may show the full list.
10. **Overlays and over-overlay items.** For every overlay state drawn (panel, dialog, menu, toast), Ledger C records which layer it sits on and which items open over it (menu, picker, tooltip, error); an over-overlay item with no drawn state (a select list open inside a panel, a toast over a dialog) is a P2 gap. The stacking correctness itself (shared z-scale, no shared values, clipping, outside-click close) is checked in `leo-design-review` rule 10.
9. **Reviewability of the target.** For a canvas or board set, check that screens are grouped in actor lanes (at least giver/actor and receiver) with numbered sections, happy path before edge cases, phone last. Lanes must sit side by side (first lane left column, second lane right column, same top edge, sections stacked top to bottom inside each); stacked or interleaved lanes are a P2 finding. Every branch (a screen leading to different outcomes by condition) is drawn as a fork: origin once, each outcome on its own row stacked below the previous, starting at the same x right of the origin, condition noted above as «↳ Se …». Siblings placed in one line read as sequence steps: P2 finding. Every list, table, feed or dashboard section forks first on its data: empty and populated are two branch rows (plus loading and error when it reads from a server); a list drawn only populated is a P1 when it can really be empty. Add a Ledger C check: list every screen with more than one outcome and confirm each outcome has its own row; a branch visible only through a Tweak is a P2 finding. An ungrouped set is a P2 finding; the Ledger C screen list follows the lane and section order so a reviewer can walk it.
8. After the user acts on the report, append one line per finding to `evals/feedback.jsonl`: `{"date","target","finding_id","ledger","severity","outcome":"accepted|rejected|deferred|missed","reason"}`. A gap someone else found later is `missed`.
