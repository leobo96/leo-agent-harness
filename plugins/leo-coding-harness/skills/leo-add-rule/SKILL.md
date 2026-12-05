---
name: leo-add-rule
description: Use when adding a coding rule as one bullet to a skill (picks the target skill and section, dry run, edits the plugin source and the repo copy, never commits), or when a PR has new review comments to turn into rules and apply to the code.
argument-hint: <the rule, in one sentence>
---

# Add a rule

Add this rule: $ARGUMENTS

`SCRIPT` = `${CLAUDE_PLUGIN_ROOT}/bin/leo-add-rule.py` when the plugin is installed, else `.agents/plugins/leo-coding-harness/bin/leo-add-rule.py` (the vendored copy in this repo).

## Steps

1. Pick the target. List the skills (`find ${CLAUDE_PLUGIN_ROOT}/skills -name SKILL.md`, or `.agents/plugins/leo-coding-harness/skills` and `.agents/skills`) and the `##` headings of the best match.
   - A rule of the user's general preference goes to a `leo-*` skill. The script edits the plugin source (set `LEO_PLUGIN_DIR` to the plugin checkout when running from the vendored copy) and the repo's vendored copy, so they stay identical.
   - A rule specific to this repo goes to a repo-only skill under `.agents/skills/` (for example `<repo>-conventions`), never to a `leo-*` skill.
   The rule is one imperative bullet in the skill's voice: bold lead phrase, then the why in one clause, no history, at most 2 lines.
2. If it fits no section, or a similar bullet already exists, extend the existing bullet without asking (the user chose this 7 of 7 times); ask only when no section fits.
3. Dry-run and show the result: `python3 SCRIPT <skill> "<section>" "<bullet>" --dry-run`.
4. If the dry-run result looks right, run it again without `--dry-run` straight away. It edits files only and never stages or commits.
5. When the rule was added during another task, ask via AskUserQuestion whether to fold it into that task's PR (the repo copy lands uncommitted and otherwise ships separately or gets forgotten).
6. Report the files changed. Remind that the repo copy still needs the user's own commit, and that a matching Grit rule or hook is a separate step (`leo-explore-grit-hook-opportunities`).

## Also covers
- **Apply PR review comments:** When a PR has new review comments to apply: read `references/apply-pr-comments.md`.
