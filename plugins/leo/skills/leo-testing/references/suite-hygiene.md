# Suite hygiene

Moved out of `SKILL.md` unchanged to keep the always-read body short.

- **Leak check before trusting a green suite:** run the single-worker shuffled vitest (e.g. `pnpm -C <package dir> exec vitest run --maxWorkers=1 --sequence.shuffle.files --sequence.seed=<n> <suspect test files>`) over ~20 seeds, on the suspect files only, never the whole package locally. A multi-worker shuffle spreads files across workers and hides cross-file leaks.
- **Characterize before a risky refactor** (boundary maths, stored keys, byte-identical output, copies that may differ): commit a test that pins the current behavior first, green on the old code; refactor in a second commit with those tests unchanged.
- **No test runs inside a multi-PR test or e2e umbrella:** during the sub-PRs do static work and type check plus lint only; one global run and a fix-all pass at the end, before the umbrella merges.
- **Node and browser-mode vitest configs split by filename** (`*.ct.test.tsx` browser, everything else Node); the browser config `include`s only `*.ct.test.tsx` and the Node config must `exclude` them, or the Node run fails on a missing `document`.
- **Shared-UI-package component tests (the only remaining CT): browser-mode projects keep `optimizeDeps: { force: true }`**: CI restores a stale `node_modules/.vite` and a stale prebundle reloads the iframe mid-run. Run one file with the package's vitest `--project=component <file>`. Component-test files that mutate page globals get an `*.ct.isolated.test.tsx` escape hatch, which slows CI, so use sparingly.
- **Browser-mode CT needs the real CSS pipeline** (e.g. the Tailwind plugin) or layout assertions pass against unstyled DOM.
- **PR checks run unit tests on the fast shared registry (`isolate: false`, one turbo package at a time); `--isolate` runs on demand through the repo's isolated-units workflow (named in its `E2E values` or CI docs).** A leaked mock already fails in shared mode, while a fresh registry per file finds order-dependent tests and import-cost regressions before they can block a release.

- Dead gates, false-red assertions and behavior-preserving verification: see `leo-debugging-and-verification` → `references/verify-before-asserting.md`.
- **Count test anti-pattern sites with a script, never score with it:** a per-test before/after count of `.first()`, `toPass`/polls, regex names and CSS locators is repeatable evidence that a fix landed. A rubric score (visible outcome, one behavior, layer fit) comes from reading the test.
