# Where tests run (all advisory: nothing blocks a merge)

Moved out of `SKILL.md` unchanged to keep the always-read body short.

- **PR gate** (the repo's PR checks; its `## Orchestrator` section says whether drafts run it): Biome, Grit plugins on changed files, type check and unit tests of affected packages, the repo's script tests and bundle checks. No UI specs.
- **UI suite:** after pushes to the Integration and Base branches (Orchestrator keys), after deploys, and nightly.
- **Locally:** unit tests and static checks (`leo-coder-workflow`). Playwright runs are the coder's single-spec run of specs it just wrote, or an orchestrator proposal the user consented to: see E2E runs.
- **Run e2e one context at a time, on any server (built artifact or the TanStack Start dev server): `E2E_CONTEXT=<name>`, never one command over spec paths from several contexts.** Chunk along context boundaries so a red names its context and the machine is not overloaded.
- **Run e2e contexts through turbo (`turbo run e2e:ctx:<name>`, workers via `E2E_WORKERS`), never by calling playwright directly.** Turbo caches and shares the result; a variant server (TanStack Start dev) gets its own turbo task with declared inputs, not a bypass.
