---
name: leo-superpowers-fallback
description: Use when planning a feature or non-trivial change and the `superpowers` plugin skills (brainstorming, writing-plans, subagent-driven-development) are NOT in the skill list. Compact stand-ins for that workflow.
---

# Superpowers fallback

Only for sessions without the `superpowers` plugin. If `superpowers:brainstorming` is in the skill list, invoke the plugin skills instead and ignore this one. Leo's rules win on any conflict (5-bullet plan and "go" gate, no per-task typecheck, coders never create worktrees).

## 1. Brainstorm (feature or behavior change, before the 5-bullet plan)

1. Read the relevant code, docs and recent commits first.
2. Ask the user one question at a time, multiple choice when possible, until purpose, constraints and success criteria are clear. Never batch questions.
3. Propose 2-3 approaches with trade-offs and a recommendation.
4. Present the design in short sections; get a yes on each before the next. Apply YAGNI: cut anything not required.
5. Write the agreed design to `.docs/plans/YYYY-MM-DD-<topic>-design.md` (or the repo's plan folder) and ask the user to review it before planning.

## 2. Write the plan (after the design is approved)

A task list a coder with no context can follow. Each task is 2-5 minutes of work and contains:

- exact file paths to create or edit;
- the failing test first (name and what it asserts), the run command, the expected failure;
- the minimal implementation;
- the run command and expected pass;
- a commit step with explicit paths.

Order tasks so each leaves the repo green. Save as `.docs/plans/YYYY-MM-DD-<topic>-plan.md`. Self-review once: every requirement maps to a task, no placeholders ("TBD", "handle errors"), names consistent across tasks.

## 3. Execute (subagent-driven)

1. Dispatch one coder per task (`leo-backend-coder` / `leo-frontend-coder`), passing the full task text, not a pointer to the plan.
2. After each task, review before the next: spec match first, then code quality (`leo-rules-reviewer`). Send findings back to the same coder; move on only when clean.
3. Independent tasks (no shared files or state) may run in parallel; dependent ones run in order.
4. After the last task run the root typecheck once, then the final review of the whole diff.
