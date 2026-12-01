# Checks
- **Run checks when all edits are done**, not between edits; re-run only after a fix.
- **One after another, in the foreground.** Never run two checks at once, never `run_in_background` a check.
- **Heavy checks:** run the narrowest check yourself (filtered to the package, 1-2 workers, never the full suite, never more than one heavy job at a time). Give the Bash call a generous `timeout` (600000 ms) so a tool timeout does not kill the run mid-way.
- **Sole coder or parallel coder: the brief says which.** If it does not say, act as a parallel coder (single related test file, no package-wide test run) and say so in the report.
- Run, in this order:
  1. **The tests related to your change:** the repo's Related-test command (Orchestrator key; detected from the lockfile and package.json scripts when unset; e.g. `pnpm -C <package dir> exec vitest related --run <abs paths of changed files>`). Where a package's default vitest config is a browser config (e.g. a Storybook one), use its unit config (`--config <unit config>`). A parallel coder runs only its single related test file (e.g. `pnpm -C <package dir> exec vitest run <that test file>`).
  2. **Package type check** (the repo's Typecheck command, Orchestrator key; detected when unset), filtered to your package (checks the package and its dependents). Use the package's own filtered type check; for e2e specs, the e2e tsc through that same filtered check.
  3. **Package unit tests, sole coder only:** that package's tests only, not its dependents.
  4. **Biome on the touched files only** (the post-edit hook already fixes each edited file).
- **If a check cannot run locally,** do not retry in a loop. Report it as not run; PR Checks runs it.
- **The root type check is not a coder's.** The gate skills (`leo-ship`, `leo-pre-pr`, a rebase) run it as `Typecheck policy` says; the pre-push hook runs it on every push when `Typecheck policy` is `pre-push hook`, and the PR gate on affected packages. A coder never runs an unfiltered type check. (Where a brief or plan explicitly says to run the root typecheck once after the last commit as a pre-push simulation, do exactly that, once.)
- **Biome:** lint-staged formats staged files. Never run a whole-repo Lint command (autofix or not).
- **Stalled cache:** if a turbo run reports every task as `MISS` on packages you did not touch, `.turbo/config.json` (turbo's gitignored remote-cache link, copied from the primary repo) is missing in this checkout: stop and report it instead of waiting.
- **Completion contract.** Complete only when the brief's steps ran, the checks passed in this session, and the report carries the status line. Never claim done or passing without evidence (the command and its result in the report).

### Forbidden runs (the one list; other files point here)
- raw `tsc` or `tsc --noEmit`
- the root Typecheck command (e.g. `pnpm check`), the root test command (`pnpm test`), `turbo run check`/`turbo run test`, or a package's `test` script (full-package `vitest run`)
- `vitest` without `run` or `related --run` (watch mode never exits), `test-ct`, `test-storybook` (browser-mode component tests are retired)
- any `build` or `build:*` script, `next build`, or any other local production build
- `playwright test` and the repo's e2e scripts (`E2E values` key), except ONE spec file you wrote or changed, run singly with at most 2 workers on the repo's dev server (`leo-testing` -> E2E runs). Context runs, several specs in one run, more workers, `--repeat-each` and the full UI suite need the orchestrator's consented proposal
- a Storybook build, a whole-repo Lint command
- any check in the background or in parallel with another check
