---
name: leo-orchestrator-sync
description: Use when the leo-orchestrator is stale (SessionStart says so), when a repo's orchestrator changed, or when Leo asks to layer his personal orchestrator on a repo's orchestrator. Finds conflicts between the two, asks how to resolve each, saves the answers in the repo's `leo-working-with-<repo>` skill and, only when asked, compiles .claude/agents/personal-leo-orchestrator.md.
---

# Orchestrator sync

Works for any repo whose `.claude/settings.json` `agent` key names its own orchestrator (a plugin agent like `plannix:orchestrator`, or a project agent). The result is a generated, gitignored `<repo>/.claude/agents/personal-leo-orchestrator.md`; the project file (its `name` is `leo-orchestrator`) overrides the `leo` plugin's generic `leo-orchestrator` by name. Never edit the repo orchestrator or the generated file by hand.

## Steps
1. Run `python3 -I ${CLAUDE_PLUGIN_ROOT}/skills/leo-orchestrator-sync/scripts/resolve-repo-orchestrator.py` from the repo. Exit 3: the repo has no orchestrator of its own, stop and say so. Else it prints the repo orchestrator path, the skill prefix (e.g. `plannix:`, empty for a project agent) and the repo name.
2. Compute its sha7: `python3 -I -c "import hashlib,sys;print(hashlib.sha1(open(sys.argv[1]).read().encode()).hexdigest()[:7])" <path>`.
3. Read the repo orchestrator, my base text (the `leo` plugin's `agents/leo-orchestrator.md`), the repo overlay skill `leo-working-with-<repo>` (in the `leo-<repo>` plugin or the repo's own skills) if it exists.
4. List every topic (tiers, agent budget, base branch, routing, review, worktrees, git, CI, checks, e2e, report style...) where the repo text and mine give different instructions. A personal rule with no repo counterpart is an extra, not a conflict.
5. Drop decisions whose sha7 differs from step 2 (stale). For each conflict with no current decision ask one AskUserQuestion: both texts in short form; options "Repo wins (Recommended)", "Personal wins", "Merge as written" (propose the merged text).
6. Append each answer as a line under "Conflict resolutions" in that skill's SKILL.md (create the skill `leo-working-with-<repo>`, with a `Use when working in the <repo> repo...` description, in the repo's plugin or `.claude/skills/`): `- <topic> | repo: <one line> | personal: <one line> | choice: <choice> | sha7: <sha7>`.
7. Keep my extras and overrides in the same skill (sections "Extras" and "Overrides"), written with the repo's skill and agent names; every "Personal wins" or "Merge" decision gets an explicit override line, repo-wins personal text is left out. Write them to a temp file `$TMPDIR/leo-extras-<repo>.md` only if step 8 is used.
8. Only when Leo wants a compiled agent instead of runtime layering: run `python3 -I ${CLAUDE_PLUGIN_ROOT}/skills/leo-orchestrator-sync/scripts/build-agent.py --repo-orchestrator <path> --extras $TMPDIR/leo-extras-<repo>.md --out <repo>/.claude/agents/personal-leo-orchestrator.md --skill-prefix <prefix>`.
9. Make sure the file is ignored: add `.claude/agents/personal-leo-orchestrator.md` to `$(git rev-parse --path-format=absolute --git-common-dir)/info/exclude` if missing, and that the repo's `.claude/settings.local.json` has `"agent": "leo-orchestrator"` (add it if missing, keep other keys).
10. Report: conflicts found, decisions reused, decisions made, the two sha7 values.

## Rules
- Never edit the repo orchestrator or the generated file by hand.
- The generated file is gitignored; the repo's overlay skill holds the saved decisions.
- A personal rule with no repo counterpart is an extra, not a conflict.
