---
name: leo-e2e-spec-drift
description: Use when CI shows red UI or e2e specs after merges, before proposing an e2e run, or when asked which specs recently merged web changes may have made stale or broken. Lists candidate specs from the diff, runs nothing, report-only. Needs the repo's `Web source path` and `E2E spec path`.
disallowed-tools: Edit Write NotebookEdit
---

# E2E spec drift

Report-only: change nothing, even when asked to fix; list the candidates and propose the fix or the run for consent. Keys come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`): `<base>` is `Base branch`, `<src>` is `Web source path`, `<e2e>` is `E2E spec path`. A missing key means say so and stop. Input: a git range (default `origin/<base>@{7.days.ago}..origin/<base>`) or a PR number. Use absolute paths.

## Steps
1. `git fetch origin <base>`, then list the changed files under `<src>` in the range (`git diff --name-only <range> -- <src>`).
2. For each changed file, grep `<e2e>` for its route, component name, test ids and any visible copy it changed (read the diff for removed or reworded strings, removed props, new gates or buttons that break substring locators).
3. For each spec that references a changed surface, check whether the same range also touched that spec (`git diff --name-only <range> -- <e2e>`). Specs not touched are drift candidates.
4. Output a table: spec | changed surface | commit or PR | what likely broke (locator, copy, gate). Mark critical or tier-0 specs by the repo's naming.
5. End with the candidate specs as one line for the e2e proposal; the run needs the user's consent (`leo-testing`, E2E runs). Never edit a spec here.
