---
description: Add a coding rule to a plugin skill and mirror it into the repo's .agents/skills copy (edit only, no commit)
argument-hint: <the rule, in one sentence>
---

Add this rule: $ARGUMENTS

1. Pick the target. List the skills (`ls ${CLAUDE_PLUGIN_ROOT}/skills`) and the `##` headings of the best match. The rule is one imperative bullet in the skill's voice: bold lead phrase, then the why in one clause, no history, at most 2 lines. A rule specific to the current repo (not Leo's general preference) targets `plannix-conventions` with `--plannix-only`.
2. If it fits no section, or a similar bullet already exists, ask which one to extend or replace instead of adding a near-duplicate.
3. Dry-run and show the result:
   `python3 ${CLAUDE_PLUGIN_ROOT}/scripts/leo-add-rule.py <skill> "<section>" "<bullet>" --dry-run`
4. After the user confirms, run it again without `--dry-run`. It edits the plugin skill and the repo copy under `.agents/skills/<skill>/`, never stages or commits.
5. Report the two files changed. Remind that the repo copy still needs the user's own commit, and that a matching Grit rule or hook is a separate step.
