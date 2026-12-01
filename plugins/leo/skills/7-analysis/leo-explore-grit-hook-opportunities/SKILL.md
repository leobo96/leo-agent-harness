---
name: leo-explore-grit-hook-opportunities
description: Use when looking for skill rules that a Grit lint rule or a post-edit hook could enforce: measures existing hits and proposes the cheapest enforcement; report only, writes nothing.
disable-model-invocation: true
argument-hint: [skill name | "all"]
disallowed-tools: Edit Write NotebookEdit
---

# Explore enforcement opportunities

Explore enforcement opportunities for: ${ARGUMENTS:-all skills}

Report only. Write no file until the user says "go".

## Steps

1. **Inventory what is already enforced.** In the current repo: the Grit rules registered in `biome.json` (`plugins`, including any `.agents/plugins/*/biome-plugins/` or `biome-plugins/` folder), and the hooks wired in `.claude/settings.json` (the `scripts/*.sh` they call). If the plugin is installed, also `${CLAUDE_PLUGIN_ROOT}/biome-plugins/*.grit` and `${CLAUDE_PLUGIN_ROOT}/hooks/leo-check-ts-core.sh`. Read the rules of the target skill(s): `.agents/plugins/*/skills/`, `.agents/skills/`, or `${CLAUDE_PLUGIN_ROOT}/skills/`.
2. **Classify every bullet** into one of:
   - **Grit**: a syntactic pattern in one file (`as` casts, `switch` without `default`, a banned call or identifier). Needs no type information.
   - **Hook**: a line-level or path-level check that is cheap and tolerates false positives (comment length, file naming, a banned import).
   - **Neither**: needs types, cross-file knowledge or judgment. Stays prose in the skill.
   - **Already covered**: name the existing rule or hook.
3. **Measure the top candidates.** For each Grit or Hook candidate, count hits in the current repo with a throwaway rule (`biome lint --config-path=<tmp> --max-diagnostics=none`) or `rg`. Sample 5 hits and say how many are genuine violations. A rule with a large backlog is "new code only", not an error today.
4. **Report a table, at most 5 rows per group**, ranked by value (violations a reviewer keeps catching) over cost:

   | Rule bullet | Enforce with | Hits | False positives in the sample | Verdict |
   |---|---|---|---|---|

   Verdicts: `build`, `build for new code only`, `skip: <reason>`.
5. **For each `build` row, show the draft**: the `.grit` pattern with its `bad`/`good` example, or the grep line for the hook with the message it would print. Do not write it.
6. **End with one next action**: the single highest-value `build` row and the exact command to start it.

A rule enters the plugin only with fixtures and a `tests/run.sh` case (Grit rules also pass `biome-plugins/test.sh`). A hook that cannot name its false-positive case is not ready.
