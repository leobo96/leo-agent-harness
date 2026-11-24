---
name: leo-optimize-test-import-time
description: Use when a test suite is slow and the cost looks like module loading rather than assertions — profiling import time, finding what drags the module graph in, and deciding which tests should not exist. Derived from cutting a backend services package from 495s to 73s of import.
---

# Optimizing test import time

A suite whose cost is module loading, not assertions. The method below took
a backend services package from **495s to 73s** of summed import (CI Tier 1
9m25s → 5m38s) across three changes. Every number here was measured; the two
hypotheses that felt most obvious were both wrong.

## The one rule

**Never act on a graph metric. Measure time.**

A dependency graph tells you an edge exists, not that it costs anything. Two
changes in this session cut the graph dramatically and bought nothing:

| change | graph effect | time effect |
|---|---|---|
| lazy-import the registry in `registryMiddleware` | 177 → 13 files reach it | **none** (618ms → 651ms) |
| strip one module's router export | one barrel edge gone | **none** |

Both looked like wins. Both were reverted. Probe, measure, revert if flat —
before writing a spec around it.

## Step 1: is it imports at all?

```bash
pnpm -C <pkg> exec vitest run 2>&1 | grep Duration   # or the repo's Related-test/test command
```

Vitest reports `import`, `transform`, `tests` separately, summed across worker
threads (so they exceed wall clock — that is expected, not a bug).

```
Duration 88.40s (transform 23.21s, import 494.95s, tests 24.70s)
```

Import 91% of all work → this skill applies. Tests dominating → optimize the
tests instead.

**Do not use `--reporter=json` for this.** Its per-file `duration` excludes
import time, which is the thing you are profiling — it reported 88s of file
duration against 511s of wall clock, and a "parallelism factor" of 0.2x that
is simply the metric not measuring what you want.

## Step 2: concentrated or spread?

Measure how many modules each test file's import graph reaches, following
**value imports only** (a type-only import is erased and costs nothing).

Bimodal is the signal to look for. Here it was 467 files under 50 modules and
45 over 300, with nothing in between — a cliff, not a gradient. Time tracked
it exactly: a 977-module test imported in 35s, a small-graph test in 1.9s.

Then confirm by timing the two groups separately. The 45 heavy files cost more
wall clock (200s) than the other 467 combined (114s).

If the distribution is flat instead, there is no target — say so and go after
CI-level wins (sharding, container/install caching) rather than the code.

## Step 3: find what drags the graph in

Walk each test's imports transitively to a suspected root (a DI container, a
god-object, an app entry) and count which first-hop module the chains pass
through. In this codebase **171 of 177 chains funnelled through one file**.

The usual culprit is a **barrel that re-exports something heavy**. A module's
`index.ts` exported its router; a router imports the DI middleware; so
importing *any symbol* — even a type-adjacent value — from the barrel built
the whole composition root.

Check consumers before assuming the export is load-bearing: those 38 router
symbols had **4 consumers** (three app entry points and one test), and taxed
512 test files.

## Step 4: the fixes, in order of payoff

1. **Move the heavy thing out of the barrel.** Routers left `modules/` for
   a routes folder (e.g. `src/apps/<app>/routes/`). Graph 84 → 30 average; import 495s → 136s.
2. **Extract logic out of wiring files** so tests import the logic, not the
   entry point. A `main`/`handler` file's pure functions belong in a
   `.ch.ts`/`.qh.ts` taking deps as parameters.
3. **Delete tests of the composition layer.** See below.
4. **Stub inert heavy leaf deps** in the test config (Sentry, otel). Works
   once; check there is still a tail before trying it again.

## Step 5: the tests that should not exist

The largest single win was deleting 14 files, not optimizing them.

A test that resolves a DI token to assert `typeof x.method === "function"`,
mounts a router to assert a status code, or parses one envelope through an
event union is asserting **that wiring is wired**. tsc proves the types; a
deploy proves it resolves. Those 14 files were 3% of the suite and ~94% of its
import cost.

**Distinguish the subject from the baggage.** A test whose *subject* is the
heavy thing is legitimately heavy — the cost is the point. The ones to delete
are those that pull the graph incidentally, to reach a schema or a pure
function sitting in the wrong file.

**Expect a real cost, and name it.** Deleting these dropped authorization
coverage for two regressions that had shipped to production. That is a
decision for the human, not a side effect to bury: state what is lost, and
put it somewhere trackable before deleting.

## Traps

- **A clean `tsc` is not a green light.** Pointing a router at its own module
  barrel type-checked fine and was a live temporal-dead-zone hazard — the
  repo's `module-cycles.test.ts` bans it because it once returned 500s in
  production. Run the architectural guards, not just the compiler.
- **Machine load invalidates measurements.** The same suite measured 88s, 196s
  and 383s within an hour at load average 33. Take before/after minutes apart
  under the same conditions, and discard runs taken under load rather than
  reporting them.
- **Phase ordering can be impossible.** A plan that promotes exports first and
  moves files second was invalid here: the intermediate state violated a
  guard. Check that each phase's *end state* is legal before promising
  independently-green phases.
- **Wall clock hides the win locally.** 8 cores amortise import ~5.6×, so a
  73% import cut showed as −16% local wall. CI's contended runner is where it
  lands.

## What to report

Import summed vs wall, before and after; the graph distribution; and the CI
job's own duration — that last one is the number anyone else will care about.
