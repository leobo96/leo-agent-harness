---
name: leo-design-corpus
description: Use when designing screens on a canvas or reviewing a canvas or built UI against design rules - the shared rule corpus (rule format, IDs, precedence, conflict handling, the design-phase scope) that the designer and both design reviewers read.
---

# Design corpus

One set of rules that `leo-design-designer`, `leo-design-canvas-review` and `leo-design-ui-review` all read, so all three agree on what a rule says and which one wins.

## Layout
- `rules/<TOPIC>.md`: one file per topic (TYPE, STATES, ...), 4-6 KB each. One rule per ID.
- `judgment/<topic>.md`: advice with no Check. Never scored.
- The project's own design system (Plannix: `DESIGN.md`, rules only, plus `DESIGN-LOG.md` for history) is read in full by every design task. Corpus rules cite its IDs in `Source`; they never replace the read.

## Rule format
```
ID: TYPE-003
Rule: one imperative sentence.
Why: one clause.
Check: lens R|C|U, the evidence that proves or breaks it on a still screen.
Severity: P0|P1|P2.
Fix: change X to Y.
Source: DESIGN.md ID or skill.
```
IDs are stable and reuse the project's prefixes. A rule line carries a status, `decided` or `shipped`; a `decided` value is a rule the designer follows and the reviewers accept, even if the code does not do it yet. A rule with no Check is advice and goes to `judgment/`.

## Scope: design phase only
If a still image can prove or break the rule, it is a design rule. Motion, keyboard, focus, ARIA, screen-reader names, real touch, performance and real loading and errors belong to the frontend skills (`leo-react-components`, `leo-react-query-and-forms`, `leo-storybook-and-i18n`, `leo-testing`). A design hands those off as pointers to the owning skill.

## Precedence (working order, first wins)
1. Resolved-conflict decisions (recorded in the plan).
2. The project's DESIGN.md rules.
3. Other recorded decisions (vote pages, canvas notes, PRD rules).
4. The user's words.
5. design-patterns, then these rules.

The ideal order (codebase, static checks, rules and docs, human prompt) is documented but not in force until every layer has been evaluated.

## Conflicts
- Found in the plan phase only. The plan lists each: request, rule ID, what each side implies.
- Resolved with AskUserQuestion. Options, recommended first: follow DESIGN.md; build the request and open a decision (Plannix: `px-ui-decision` vote); amend DESIGN.md.
- The answer is recorded as a resolved-conflict decision and outranks DESIGN.md for that case.
- After a deviation or amendment, the plan proposes the DESIGN.md update (abstracted pattern, proposed rule ID, scope, check). Once merged, the decision retires into DESIGN.md.
- Reviewers never find conflicts. Two rules that seem to clash are a corpus defect: report `corpus-conflict` (rule IDs, subject), score neither for that element, never deduct design points.

## Corpus lint
Run by hand before each release of the corpus (no script yet): every rule block has Rule, Why, Check, Severity, Fix, Source; every Check names a lens; no severity P0 outside what the floor owns; overlapping rules name which one scores.
No two active rules give opposite verdicts on the same subject and scope; no value stated in two places; every rule line has a Check or is in `judgment/`.

## Status
Pilot: `rules/TYPE.md` and `rules/STATES.md` have been run through six independent reviews (spread of raw scores 6 points). `rules/HIERARCHY.md`, `SPACING.md` and `COLOR.md` are first drafts, untested. All are drafts distilled from the design skills and need a run of both reviewers before more topics are added.
