---
name: leo-superpowers-fallback
description: Use when planning, executing, reviewing or finishing a non-trivial change and the matching `superpowers:*` skill is NOT in the skill list. Maps every superpowers skill to its stand-in in this plugin, with compact stand-ins for the ones leo has no other skill for.
---

# Superpowers fallback

The `superpowers` plugin is a recommended companion of `leo`, not a hard dependency: the plugin manifest cannot declare an optional dependency, and a hard one would disable `leo` whenever `superpowers` is off. This skill is the fallback.

**Rule:** for each step below, if the matching `superpowers:*` skill is in the skill list, invoke it and ignore the stand-in. If it is not, use the stand-in. Leo's rules win on any conflict, with or without superpowers (5-bullet plan and "go" gate, no per-task typecheck, coders never create worktrees, consent only for shared branches).

## Coverage map

| `superpowers:` skill | Stand-in when absent |
|---|---|
| `brainstorming` | §1 below |
| `writing-plans` | §2 below |
| `subagent-driven-development` | §3 below |
| `executing-plans` | §4 below |
| `requesting-code-review` | §5 below |
| `receiving-code-review` | §6 below |
| `finishing-a-development-branch` | §7 below |
| `writing-skills` | §8 below |
| `test-driven-development` | `leo-coder-workflow` (Red first) |
| `systematic-debugging` | `leo-debugging-and-verification` |
| `verification-before-completion` | `leo-debugging-and-verification` |
| `dispatching-parallel-agents` | `leo-parallel-agent-dispatch` |
| `using-git-worktrees` | `leo-git-and-release-workflow` (worktrees) |
| `using-superpowers`, `diagnosing-superpowers` | none needed |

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

## 4. Execute inline (no subagents, or a short plan)

For a plan of a few tasks, or when no subagent tool is available, work the plan yourself in the current session.

1. Read the whole plan first; raise gaps or contradictions with the user before editing, not midway.
2. Do the tasks in order, one at a time: failing test, minimal implementation, explicit-path commit. Mark each task done as you finish it.
3. Stop and ask when a task is blocked, a test fails for an unexpected reason, or the plan turns out to be wrong. Never guess past a blocker.
4. After the last task run the root typecheck once, then review the whole diff before reporting done.

## 5. Request a review (after the last task, before opening the PR)

1. Run the diff-level reviewers that apply: `leo-rules-reviewer` always; `leo-be-guidelines-auditor` for backend, `leo-copy-conformance-reviewer` for UI copy, `leo-secrets-exposure-reviewer` for env, auth or webhook changes.
2. Give each reviewer the diff and the stated requirement, not your conclusion, so the read is not anchored on yours.
3. Fix or answer every finding before opening the PR; list what you skipped and why.

## 6. Receive a review (human or bot comments)

1. Read all the feedback before acting on any of it.
2. Verify each point against the code before implementing: is it true, is it in scope, does it break something else? Push back with evidence when it is wrong.
3. Ask when a comment is unclear; never implement a guess.
4. Fix one item at a time and re-run the affected tests. No performative agreement ("great catch") and no drive-by changes beyond what was raised.

## 7. Finish the branch (work done, checks green)

1. Confirm the root typecheck and the affected tests passed in this session.
2. On a feature branch, "done" means pushed. Open the PR as a draft against the right base (verify with `gh pr view --json baseRefName`), then mark it ready only when CI should run.
3. Merging into `dev`, `staging` or `master` needs consent in the current turn; wait for green CI, then squash. A promotion PR is the user's to merge.
4. After merge: delete the remote and local branch, remove the worktree, stop any servers started from it, and back-port `staging` to `dev` in the same session. Details in `leo-git-and-release-workflow`.

## 8. Write or change a skill

1. A skill earns its place only if a session got something wrong without it. Write the failure first, then the smallest rule that prevents it; check that it fails without the skill and passes with it.
2. The `description` says when to use it (symptoms and triggers), never what the skill does.
3. One topic per skill, rules as one-line bullets with the why, details in `references/`. Scripts a skill needs ship inside the plugin and are called through `${CLAUDE_PLUGIN_ROOT}`.
4. Name it `leo-<topic>` and add it to the README. Weigh its always-loaded cost first (`leo-skill-installation`).
