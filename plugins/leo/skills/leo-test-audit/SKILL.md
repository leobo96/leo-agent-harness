---
name: leo-test-audit
description: Use when auditing or speeding up a test suite, in one of three modes. Strategy: audit a repo's testing strategy, CI speed, flaky tests, or how test and CI load behaves with many parallel coding agents, and turn the findings into a report and a ranked improvement list. Corpus: evaluate and optimize a large UI/e2e test corpus (hundreds to thousands of Playwright tests) - scoring every test on a rubric, classifying into core/extra/other layers, re-bucketing files by journey, splitting multi-claim tests, moving logic to unit tests, regrouping run contexts, publishing an audit artifact. Import time: a test suite is slow and the cost looks like module loading rather than assertions - profiling import time, finding what drags the module graph in, deciding which tests should not exist.
---

# Test audit

Pick one mode, then read its file before doing anything; never work from memory.

| Mode | Use when | Read |
|---|---|---|
| Strategy | whole-repo testing strategy, CI speed, flakiness, load from many parallel agents | `references/strategy-mode.md` (method and report shape in `references/strategy/`) |
| Corpus | scoring and re-layering a large Playwright/UI test corpus | `references/corpus-mode.md` (briefs, rules and evidence in `references/corpus/`) |
| Import time | slow suite whose cost is module loading | `references/import-time-mode.md` |

Strategy usually comes first; corpus and import-time are the deep dives it points at. For writing tests and picking layers, see `leo-testing`.
