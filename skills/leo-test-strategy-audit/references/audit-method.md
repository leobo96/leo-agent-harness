# Audit method: commands and sources

Prefer existing tools; add no scripts.

## Inventory
- Test files by layer: `git ls-files | rg '\.(test|spec)\.' | ...` grouped by suffix and folder; count Playwright specs with the runner's `--list`.
- Where each runs: read `.github/workflows/*`, `turbo.json`, root and package scripts, pre-push hooks.

## CI timing
- `gh run list --workflow <name> --branch <base> --limit 30 --json databaseId,conclusion,createdAt,updatedAt`; per-job times via `gh run view <id> --json jobs`.
- Compare job durations, not only run totals; find the long pole. Record cold vs warm cache runs separately.

## Flakiness
- Failed runs per spec over the last 30 runs: `gh run view <id> --log-failed`. Count repeat offenders; note specs failing in most failed runs.
- Green rate of each suite separately (PR vs post-deploy vs nightly).

## Local load
- Peak memory: `/usr/bin/time -l <command>` (macOS) or `-v` (Linux), at default and capped workers; editor language-server RSS per window. Compute fixed cost for N parallel agent sessions and what remains for checks.
- Cache: run the type check twice (miss, then hit) and report both.

## Static layer
- Type-check flags actually enabled, linter plugin warning counts by rule, formatter scope. Note what is a hard gate vs advisory.

## Agent infrastructure
- Read `CLAUDE.md`, rules, skills, agents, hooks, memory notes. Flag stale facts, unbounded heavy commands, duplicates between personal and repo copies, conflicting instructions.
