---
name: leo-audit-prompts
description: Use when asked to audit session logs for prompts the user always answers the same way, or to make the orchestrator ask less: finds recommended options accepted every time, manual permission approvals, typed one-word replies, hook denials and interrupts, then proposes silent defaults and applies the approved ones.
---

# Audit prompts

Goal: fewer prompts to the user, by deciding silently where the answer never changes, and by fixing what causes wasted turns. Read-only until the user approves the edits.

## Steps
1. Run `python3 ${CLAUDE_PLUGIN_ROOT}/bin/leo-audit-prompts.py` (add a projects dir to audit another repo). It scans `~/.claude/projects/<cwd-slug>/*.jsonl` and prints the report; run it in the background, it takes about 2 minutes on 200 sessions.
2. Read the sections and rank candidates:
   - **Accepted rows:** a recommended label accepted every time with 3+ asks is a silent-default candidate. Typed "Other" answers count as misses, so check the misses before calling a rate low.
   - **Manual approvals:** `cd <path> && …`, variable-prefixed scripts and `gh` verbs mean a compound command defeated an allow rule. Fix the command form first; add an allowlist rule only for read-only patterns.
   - **Hook messages, by sessions:** a hook that asks (`permissionDecision: ask`) is a user prompt; one that denies is a wasted turn. Test a suspected false positive by piping sample commands into the hook script before changing it.
   - **Short replies and interrupts:** "go", "ship", "check" mean a follow-up the agent could take on its own. An interrupt right after a tool is usually a rejected prompt.
3. Present the ranked list and the proposed edits, then ask with `AskUserQuestion`. Never apply a silent default the user has said to keep asking (check memory feedback files first).
4. Apply approved edits: playbook and agent text under `plugins/leo/`, user-level allowlist and env in `~/.claude/settings.json`, never the repo's `.claude/settings.json`. Commit explicit paths and push; the leo plugin repo takes direct pushes, no PR.
5. Report what changed and what was left. Remind the user to watch the next few sessions for overrides and add a question back when one appears.

## Limits
- Counts are per label or per session; raw line counts are inflated by resumed sessions.
- Never allowlist writes (for example `save_issue`) or interpreters just because they are frequent.
