---
name: leo-test-corpus-evaluation-and-optimization
description: Use when evaluating and optimizing a large UI/e2e test corpus (hundreds to thousands of Playwright tests) - scoring every test on a rubric, classifying tests into core/extra/other layers, re-bucketing files by journey, splitting multi-claim tests, raising scores to a target, moving logic to unit tests, regrouping run contexts for cache and runtime, and publishing an audit artifact. The user's optimal process, decision rules and the traps of the first run.
---

# Test corpus evaluation and optimization

The outcome of a full pass:
- **Every test classified** into `core` (the main happy path of one user goal, one per goal), `extra` (edge cases and UX around a goal) or `other` (`cosmetic`, `analytics`, `unit`, `component`, `harness`), and sitting in the folder of its class.
- **Every test scored** 0-2 on five criteria (C1..C5, 10 max), by agents that read the code.
- **Every C2 loss split**, so each test makes one claim, with each part classified.
- **Quality raised** to the target, or what is left below it named with its cause.
- **Run contexts regrouped** for runtime and cache.
- **An audit artifact** that shows every layer with its tests, scores and the reason for each lost point.

Repo values (spec root, context manifest, context command, timeouts module, critical tag) come from the repo's `## Orchestrator` E2E values. Plannix examples below are labelled.

Related rules, not restated here:
- `leo-testing`: E2E runs, plus the two context-run rules above it.
- `leo-testing` `references/layers-and-e2e.md`, "Writing a 10/10 UI test": the fixes a coder applies.
- `leo-engineering-principles`: "Finish the whole planned pass before validating it" and "Apply a decided organization end to end".

## The rubric (0-2 each)
- **C1 visible outcome:** asserts what the user sees. A URL scores 2 only when the destination is the claim. A request spy needs a visible outcome beside it.
- **C2 one real behavior:** one claim per test; the title states exactly that claim.
- **C3 hermetic:** every external call is mocked; no real clock or network.
- **C4 deterministic:** no `.first()/.last()/.nth()` without a source-checked comment, no `toPass` or poll, no regex or retyped names, no CSS where a role fits, no bare or unexplained timeout.
- **C5 right level:** the claim is not better tested by unit or component tests; geometry and layout belong in `cosmetic`.

**Calibration (write it into every scorer brief):**
- A timeout that is a named constant from the shared timeouts module is explained and costs no C4 point. Plannix: `e2e/_shared/timeouts.ts`.
- A positional pick with a source-checked comment costs nothing.
- A loop that builds tests is one row per generated title when the items are literal. Otherwise it is one template row.
- The scorer's row count must equal the spec's `test()` count.
- Tracking specs score on the event contract, not on a visible result.

## The classes (decide them in step 0, never re-decide)
- **core:** the single test whose failure means the goal is broken for a real user.
  - One goal is one spec name, and a goal has at most one core test.
  - For a critical spec (`.t0` / `@critical`), the core test is the one carrying the critical claim.
  - Parts split off a critical test do not stay core automatically: each part is classified on its own merits.
- **extra (the default):** validation, error and empty states, navigation, keyboard, URL state, display preferences, secondary parts of a goal, one claim of a split.
- **cosmetic:** layout, geometry, computed style, paint, skeleton timing and DOM position.
  - Component-level claims also wait here when no component test may be written.
- **analytics:** events and vendor calls leaving the app. One folder; Plannix merged the UI analytics and tracking suites into it.
- **unit:** the whole claim is pure logic, a payload or a count that a vitest test can assert once the logic is extracted.
- **component:** the whole claim is one component's attribute, label, field state or DOM count.
- **harness:** tests of the test harness itself (for example the unmocked-request reporter).

An attribute that is the user-visible outcome (a link's destination) is not demoted to cosmetic, unit or component.

## Optimal process
Moved to `references/optimal-process.md` unchanged. Read it before this section; do not work from memory.

## Decision rules agreed with the user
This section moved to `references/decision-rules.md` (rules include: Every listed test is in scope; Critical tests may be changed, split or moved under the product owner's delegation; No new component tests; Unit moves need a seam; Classify before splitting, and split once; Score by reading, always). Read it before working on this topic.

## Audit data and merge
- **Artifact data:** one `DATA` object keyed by layer (`core`, `extra`, `cosmetic`, `analytics`, `unit`, `component`, `harness`). Each row is `{t, n, s, j, sc, w, c, x, k}`:
  - `t`: the full title joined by ` > `.
  - `n`: the multiplicity (how many listed runs share the row). The page sums it for the tab counts.
  - `s`: the spec path under the e2e root, without `.spec.ts`.
  - `j`: the journey.
  - `sc`: the score, 0-10, or `null` for unscored.
  - `w`: the goal, shown in the Goal column (for other layers, the reason for the layer).
  - `c`: `[C1..C5]`.
  - `x`: why the test is not at 10.
  - `k`: C4 sites before and after, `[a, b]`, or `null`.
- **Merge, once per iteration:**
  1. Build the rows from the fresh `--list`, never from the previous data. Rows absent from the list are dropped, and that includes stale `unit`, `component` and `harness` rows.
  2. Index the score lines of all passes in chronological order, so the latest wins.
  3. Match each listed test on (full spec path, full title).
  4. Fall back to (spec stem, normalised leaf title) only inside the same layer folder.
  5. For a generated title, match the loop templates of that spec, searching from the newest pass backwards.
  6. Carry `w` and `k` over from the old row. Keep `n` as the multiplicity; never overwrite it.
  7. A row still unmatched gets `sc: null` and is shown blank. Score it in the next rescore; never inherit a sibling's score.
- **Publish:**
  - Patch the `DATA` block and the per-layer notes in one script that asserts each replacement.
  - Before publishing, grep the saved file for the new numbers, then publish.
  - The full algorithm and the check list are in `references/audit-data-and-merge.md`.

## Reusable artifacts (`references/`)
- **`read-pass-brief.md`:** the scorer and classifier with C2 verdicts. Mode A is step 2; Mode B is the step 4 rescore of changed specs.
- **`apply-pass-brief.md`:** one coder per journey. It covers the re-bucketing moves, the C2 splits with classified parts, trims, quality fixes and unit moves. The step 4 residual split pass reuses it with only the remaining rows.
- **`classifier-brief.md`:** reclassification only, for example after a rebase or outside changes.
- **`audit-data-and-merge.md`:** the row schema, the merge algorithm, and the publish checks.
- **Not a template:** an end-check script that calls Playwright directly. That was a workaround for contexts that had not been regenerated. Validate through the context task (step 7).

## Dispatch hygiene (every agent)
- Fill every `{{...}}` placeholder of a brief, then grep the filled brief for a leftover `{{` or `LIST` before sending. A `<...>` in a brief is a format description and stays.
- Give each agent a unique report path in its own task line, never in a shared round note.
- State the agent's file ownership and its forbidden files.
- Readers append one line per test after each spec. The main session parse-checks every JSONL output at the merge.
- On a spend-limit stop, resume the same agents with SendMessage: their work is saved in the worktree. Then size the next waves smaller.

## Costs and sizing (approximate, from the first run on about 3,100 Playwright tests)
This section moved to `references/costs-and-sizing.md` (rules include: Final layout; A read wave; C2 analysis; Re-bucketing 20 journeys; An apply or split wave; Context regrouping). Read it before working on this topic.

## What went wrong in the first run (evidence; each points to the step that now prevents it)
This section moved to `references/first-run-evidence.md` (rules include: Reading the corpus three times; A brief with a literal placeholder; Scores by script; Helpers not opened, long specs partly read; Duplicate core; Stem-only matching). Read it before working on this topic.
