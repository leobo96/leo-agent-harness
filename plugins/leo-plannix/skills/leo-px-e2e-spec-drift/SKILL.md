---
name: leo-px-e2e-spec-drift
description: Use when CI shows red UI or e2e specs after merges, before proposing an e2e run, or when asked which specs recently merged web changes may have made stale or broken. Lists candidate specs from the diff; runs nothing. Report-only.
disallowed-tools: Edit Write NotebookEdit
---

# E2E spec drift

Report-only: change nothing, even when asked to fix: list the candidates and propose the fix or the run for consent. Input: a git range (default `origin/staging@{7.days.ago}..origin/staging`) or a PR number. Use absolute paths.

## Steps

1. `git fetch origin staging`, then list the changed `apps/web/src/**` files in the range (`git diff --name-only <range> -- apps/web/src`).
2. For each changed file, grep `apps/web/e2e/ui/` for its route, component name, `data-testid`s and any visible copy it changed (read the diff for removed or reworded strings, removed props, new gates or buttons that break substring locators).
3. For each spec that references a changed surface, check whether the same range also touched that spec (`git diff --name-only <range> -- apps/web/e2e/ui`). Specs not touched are drift candidates.
4. Output a table: spec | changed surface | commit or PR | what likely broke (locator, copy, gate). Mark `@critical` or `*.t0.spec.ts` specs.
5. End with the list of candidate specs as one line, for the e2e proposal (the run needs Leo's consent; see `leo-testing` → E2E runs). Never edit a spec here.
