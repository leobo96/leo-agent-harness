---
name: leo-test-audit
description: Use when auditing or speeding up a test suite, in one of three modes. Strategy: audit a repo's testing strategy, CI speed, flaky tests or load from many parallel agents, into a report and ranked improvements. Corpus: evaluate and re-layer a large UI/e2e test corpus (score every test, classify core/extra/other, re-bucket by journey, split multi-claim tests, regroup run contexts). Import time: a suite is slow because of module loading, not assertions (profile imports, find what drags the module graph in).
---

# Test audit

Pick one mode, then read its file before doing anything; never work from memory.

| Mode | Use when | Read |
|---|---|---|
| Strategy | whole-repo testing strategy, CI speed, flakiness, load from many parallel agents | `references/strategy-mode.md` (method and report shape in `references/strategy/`) |
| Corpus | scoring and re-layering a large Playwright/UI test corpus | `references/corpus-mode.md` (briefs, rules and evidence in `references/corpus/`) |
| Import time | slow suite whose cost is module loading | `references/import-time-mode.md` |

Strategy usually comes first; corpus and import-time are the deep dives it points at. For writing tests and picking layers, see `leo-testing`.

## Reference files
- Strategy mode: `references/strategy/audit-method.md`, `references/strategy/industry-landscape.md`, `references/strategy/report-structure.md`
- Corpus mode, process and rules: `references/corpus/optimal-process.md`, `references/corpus/decision-rules.md`, `references/corpus/costs-and-sizing.md`, `references/corpus/first-run-evidence.md`, `references/corpus/audit-data-and-merge.md`
- Corpus mode, subagent briefs: `references/corpus/read-pass-brief.md`, `references/corpus/classifier-brief.md`, `references/corpus/apply-pass-brief.md`
