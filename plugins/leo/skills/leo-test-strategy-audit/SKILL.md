---
name: leo-test-strategy-audit
description: Use when asked to audit a repo's testing strategy, CI speed, flaky tests, or how test and CI load behaves with many parallel coding agents, and to turn the findings into a report and a ranked improvement list.
---

# Test strategy audit

Produce an evidence-based audit: industry baseline, what the repo does today (measured), ranked opportunities. Read-only until the report is agreed; fixes are a separate, planned step.

## Rules
- **Measure before you claim.** Every number is labelled measured (command or run id) or estimated. No number without a source.
- **Ask for the constraints first, then stop asking.** Machine (cores, RAM, agent count), CI time budget, whether tests gate merges or are advisory, anything out of scope. Record the answers in the report header.
- **Match the repo's stance.** If tests are advisory, never propose a gate. If scripts are discouraged, propose config or an existing command first; a new script needs a named owner and recurring use.
- **Business context beats assumptions.** Read the repo's product docs before judging which layers matter.
- **Delegate wide reads, not conclusions.** Subagents scout (inventory, run history, infra files); you write the findings and verify any claim you plan to publish.

## Procedure
1. **Frame** (5 min): constraints above; read `CLAUDE.md`, CI workflows, the task runner config, test configs. Optionally read `references/industry-landscape.md` for the baseline.
2. **Inventory:** test files per layer (static, unit, component, UI/e2e, live), which run where (PR, post-deploy, nightly), CI job graph. Commands: `references/audit-method.md`.
3. **Measure:** PR checks wall time per job (last 20–30 runs), cache hit vs miss for the type check, peak RSS of each heavy local run at default and capped workers, flaky history (failed runs, which specs repeat). Never run a full production build or long e2e locally to measure; use CI run data.
4. **Audit the agent infrastructure too:** rules, skills, agents, hooks, memory. Find stale facts (where tests run, dead links), instructions that make agents run heavy jobs unbounded, and duplicated personal vs repo copies.
5. **Rank opportunities** by effect on feedback time or trust in the signal, with effort, risk and the evidence line. Keep to ten; separate non-test items.
6. **Publish the report as an artifact** and return its link as the result. Load the artifact-design skill first (and dataviz for the charts), build the page from `references/report-structure.md`, publish it with the Artifact tool, then give the user the URL with a short summary. Update the same artifact (same file path or URL) on revisions; do not paste the report into the reply. Say what you did not verify.
7. **Hand off:** offer the plan step (brainstorm the ranked list, then a plan); do not start fixing.

## Pitfalls
- A green PR run proves little about the post-deploy suite; check both.
- `--filter=pkg...` selects dependencies, `--filter=...pkg` selects dependents (turbo).
- A cache hit and a miss differ by 10–40x; report both, not one average.
- GitHub Actions caches restore only from the current ref, its base or the default branch; new branches start cold unless the default branch seeds them.
- Shared-registry vitest (`isolate: false`) hides cross-file mock leaks until workers drop to one.
