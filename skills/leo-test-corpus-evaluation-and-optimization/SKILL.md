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

Run the steps in this order. A step is done only when its done-condition holds. Never start a validation run, a rescore or a publish on a partial step.

### Step 0. Frame and decide once
- **Inputs:** the tracker issue, the repo's test rules, and the current layout and context manifest.
- **Who:** the main session, with the user.
- **Decide with one AskUserQuestion round, then never ask these again:**
  - The rubric and its calibration.
  - The class definitions.
  - The target and the stop rule, for example "core 10/10, extra as high as possible, or stop after 3 improvement iterations".
  - Which layers are in scope.
  - Delegations: product-owner delegation for critical-test changes, and approval for product or fixture changes such as accessible names or a skip link.
  - The context plan (see step 5): its shape and the runtime cap (Plannix: at most 5 minutes cold per context).
  - The agent budget.
  - The validation policy: one consented run at the end.
  - Whether rescoring is part of the plan.
- **Output:** a decisions block in the plan. A Linear comment or a handoff file holds it, and every brief quotes it.
- **Done when:** no open decision remains that a later step would need to ask about.

### Step 1. List the corpus
- **Who:** the main session, with a script. Listing is mechanical; scoring never is.
- **Do:**
  - Run Playwright `--list --reporter=json` over every project in scope, plus the unit and component inventories.
  - Flatten the list to rows of (spec path, full title joined by ` > `).
  - Count `test()` declarations per spec.
  - Build the chunks: split by file, with roughly equal test counts (about 150-250 tests per reader). A long spec stays whole in one chunk.
- **Output:** `list.json`, `rows.json` and `chunks/files-<N>.txt`.
- **Done when:** the row count is reconciled against the listed count. The known gap is loop templates, which the list expands and the code declares once.
- **Rerun step 1** after every change to the corpus, before spawning any reader. Readers always get a fresh list.

### Step 2. One read pass: score, class and verdict per test
- **Who:** read-only reader agents, `general-purpose` on sonnet, one per chunk.
  - Never use `Explore`: it reads excerpts.
  - Never use the reviewer agent as a bulk scorer.
  - Never use a script or regex counter.
- **Brief:** `references/read-pass-brief.md`.
- **Each reader:**
  - Reads every spec in full, in chunks of about 400 lines.
  - Opens every helper and page object a claim depends on.
  - Appends one JSON line per test: the scores, the class, and a C2 verdict (`KEEP`, `SPLIT` with parts and a class per part, `TRIM`, or `MOVE`).
  - Appends after each spec, so a stopped agent loses nothing.
- **Core check:** the main session applies the repo-wide core rule. A goal keeps exactly one core test, and a promotion is accepted only where the goal has no core test elsewhere.
- **Output:**
  - The merged audit data (see "Audit data and merge").
  - The first artifact publish, which is the baseline.
  - Per-journey manifests for step 3.
- **Done when:**
  - Every listed test has a row.
  - Every chunk's row count equals its `test()` count.
  - Each reader reported that it opened the helpers.

### Step 3. One apply pass per journey: organize, split, fix
- **Who:** coder agents (frontend coder on sonnet), one per journey.
  - Disjoint files; at most 4 in parallel in one worktree, or the user's budget.
  - One more coder owns the context manifest and generator files. No journey coder touches them.
- **Brief:** `references/apply-pass-brief.md`. It covers the re-bucketing moves, the C2 splits with each part placed by its class, the trims, the quality fixes, and the unit moves.
- **Rules for coders:**
  - May:
    - Move, split and trim tests.
    - Rename tests to one-claim titles in the user's verb.
    - Add helpers in one shared module per spec name (specs never import each other).
    - Make assertions exact, add visible end states and use named timeouts.
    - Extract pure logic to a unit test, red-first.
  - May not:
    - Run Playwright, dev servers or e2e tasks.
    - Write new component tests.
    - Weaken or drop a claim that nothing else asserts.
    - Change product code without the approval from step 0.
    - Invent a heading or mock they cannot verify from source.
    - Commit, unless the plan says so.
  - Keep `describe` wrappers so full titles stay stable.
  - A chained walk splits into one test per step when each step has a setup shortcut. Otherwise keep one walk and name the unreachable step.
- **Output:** a report file per journey that lists moves, splits (old title to new titles), trims, skips with the reason, and specs changed but not run.
- **Done when:**
  - Every manifest row is applied, or skipped with a rule-based reason (no seam, no component tests, needs a product change).
  - The root type check and Biome are green once all coders have landed.

### Step 4. Rescore what changed, merge, iterate to the target
- **Do:**
  1. Relist (step 1).
  2. Rescore only the specs that changed since their last score: the read-pass brief in rescore mode.
  3. Merge once per iteration.
  4. Publish the artifact.
- **Residuals:**
  - Rows still below target go to one more apply pass with the scorer's current reason. The pass covers only those rows, and it must read the current file.
  - Stop at the target, or after the N iterations from step 0.
  - Then sort what is still below target by cause:
    - needs a product change (an accessible name, a landmark);
    - an external hand-off with no landmark of ours (Stripe, booking);
    - needs a fixture change;
    - belongs to another layer.
  - Ask once: accept these as limits, or approve the product or fixture changes.
- **Done when:** the target is met, or every row below it carries a named cause and the user's decision.

### Step 5. Regenerate contexts and strict-check
- **Who:** the manifest coder, or the main session.
- **Shape (decided in step 0):**
  - Core: a few contexts named for product areas, each under the runtime cap. Plannix: 3 core contexts, chosen by simulating 90 days of commits against 1, 2, 3 and 4 shards.
  - Extra: about 10 contexts inside product areas, at most about 300 tests each.
  - Cosmetic: split by file name, with known-flaky specs in a context of their own.
  - Analytics: one context.
  - Name contexts so a person understands them, and use one set of contexts locally and on CI.
- **Cache key:**
  - Hash the target stage, not `CI`. Plannix: `E2E_CACHE_TARGET`.
  - Run shape (workers, reporter, retries) is pass-through, never hashed.
- **Do:**
  - Edit the manifest by hand from the decided groups. Never derive it from the current folders.
  - Then run the generator and the strict check. Plannix: `node scripts/gen-e2e-context-tasks.mjs`, then `node scripts/check-e2e-contexts.mjs --strict`.
- **Done when:** every spec belongs to exactly one context (or to a listed exclusion) and the strict check reports 0 problems.

### Step 6. Commit the whole pass
- Commit in reviewable units: product changes, helpers, moves, splits, the manifest. Use the commit message rules for critical tests.
- Run the root type check once, after every coder has finished.
- **Done when:** the tree is clean and the gates are green.

### Step 7. One validation run, with consent
- Propose it once, through AskUserQuestion. The consent covers the mode, the contexts and the workers.
- Run the core contexts on the built app through the repo's context task, one context at a time, in sequence. Plannix: `pnpm turbo run e2e:ctx:<name> --filter=web` for `core-roadmap-and-signup`, then `core-wealth-and-investing`, then `core-home-budget-and-account`, with workers through `E2E_WORKERS`.
- Before each run:
  - Check that the port is free.
  - Check that the context resolves to more than 0 tests.
- **Classify every red** (regression, outdated, flaky, load noise):
  - Re-run a failing spec alone, warm. A spec that passes alone was load noise.
  - Fix the rest with the test-value rules, and rescore only the touched specs.
- Extra and cosmetic contexts are advisory. Run them only if the consent includes them.
- **Done when:** the core contexts are green, or every red is classified with a fix or a ticket.

### Step 8. Publish and hand over
- Republish the artifact from the final merge, and update the PR body: counts per layer, share at 10, mean, the limits, and what was not run.
- Merge or ship only on the user's explicit "ship". A plan approval or a goal hook is not ship consent.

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

