---
name: leo-superpowers-fallback
description: Use when planning, executing, reviewing or finishing a non-trivial change and the matching `superpowers:*` skill is NOT in the skill list. Maps every superpowers skill to its stand-in in this plugin, with compact stand-ins for the ones leo has no other skill for.
---

# Superpowers fallback

The `superpowers` plugin is a recommended companion of `leo`, not a hard dependency: the plugin manifest cannot declare an optional dependency, and a hard one would disable `leo` whenever `superpowers` is off. This skill is the fallback.

**Rule:** for each step below, if the matching `superpowers:*` skill is in the skill list, invoke it and ignore the stand-in. If it is not, use the stand-in. the user's rules win on any conflict, with or without superpowers (5-bullet plan and "go" gate, no per-task typecheck, coders never create worktrees, consent only for shared branches).

## Coverage map

| `superpowers:` skill | Stand-in when absent |
|---|---|
| `brainstorming` | §1 below |
| `writing-plans` | §2 below |
| `subagent-driven-development`, `executing-plans` | §3 below (choose the mode, then §3a or §3b) |
| `requesting-code-review` | §4 below |
| `receiving-code-review` | §5 below |
| `finishing-a-development-branch` | §6 below |
| `writing-skills` | §7 below |
| `test-driven-development` | `leo-coder-workflow` (Red first) |
| `systematic-debugging` | `leo-debugging-and-verification` → Fallback process |
| `verification-before-completion` | `leo-debugging-and-verification` → Verification standard |
| `dispatching-parallel-agents` | orchestrator → Agent budget (the user picks the cap; disjoint file sets) |
| `using-git-worktrees` | `leo-git-and-release-workflow` (worktrees) |
| `using-superpowers`, `diagnosing-superpowers` | none needed |

## 1. Brainstorm (feature or behavior change, before the 5-bullet plan)

1. Read the relevant code, docs and recent commits first; never ask what the project already answers.
2. Ask the user one question at a time, multiple choice when possible, until purpose, constraints and success criteria are clear.
3. Propose 2-3 approaches with trade-offs and a recommendation; the user picks.
4. Present the design in short sections, a yes on each. Apply YAGNI: cut anything not required.
5. Write the agreed design to `.docs/plans-local/YYYY-MM-DD-<topic>-design.md` and get the user's approval before planning. No code before it.

## 2. Write the plan (after the design is approved)

A task list a coder with no context can follow. Start with a **Global constraints** block (the spec's project-wide rules, exact values verbatim); every task obeys it. Each task is 2-5 minutes of work and contains:

- exact file paths to create or edit;
- the failing test first (name and what it asserts), the run command, the expected failure;
- the minimal implementation;
- the narrow, per-package run command and expected pass (never the full suite or a root check);
- a commit step with explicit paths.

Order tasks so each leaves the repo green. Save as `.docs/plans-local/YYYY-MM-DD-<topic>-plan.md`. Self-review once: every requirement maps to a task, no placeholders ("TBD", "handle errors"), names consistent across tasks. Execution starts only after the user's "go"; after it, run the tasks in order without asking between them.

## 3. Implement: choose the mode, then run it (after the plan has the user's "go")

Make the choice before the first edit and say it in one line.

| Plan shape | Mode |
|---|---|
| A few tasks, tightly coupled (shared files, each task builds on the last), or a single package | **One coder**: work it inline (3b), or hand the whole plan to one coder |
| Many tasks, or independent tasks in different packages or modules | **Subagents**: one coder per task or package (3a) |
| No subagent tool available | Inline (3b) |

The user's Agent budget answer (orchestrator) decides between inline (3b) and subagents (3a). When it is not obvious, give the recommendation and a one-line reason and let the user pick. Never split work across coders that would edit the same files.

**Completion contract (both modes):** a task is complete only when its steps ran and its narrow checks passed in this session with the output read. Every coder report ends with a status line: DONE, DONE_WITH_CONCERNS, BLOCKED or NEEDS_CONTEXT. Never claim done without evidence.

### 3a. Subagents

1. Dispatch one coder per task or package (`leo-backend-coder` / `leo-frontend-coder` / `leo-fullstack-coder`), model named explicitly (haiku for mechanical 1-2 file tasks, sonnet for integration and judgment, opus for architecture), passing the full task text plus the global constraints. Implementers and reviewers always use these typed agents (`leo-reviewer` for review), never general-purpose, so the conventions skills are preloaded.
2. Coders never create worktrees, except umbrella sub-PR coders, who create a detached one off the umbrella branch (no full install, only the related test file for red-first when the brief says how dependencies resolve, hooks off for their commit), land it into the umbrella worktree one at a time and remove it afterwards; the orchestrator checks in the umbrella. Parallel only on disjoint file sets. They commit only when the brief asks and never run e2e (`leo-testing`, E2E runs).
3. After each task, one `leo-reviewer` pass: spec compliance first, then code quality. Send findings back to the same coder; re-review only the fixes. Bounded loop: 5 rounds max; from round 4 re-dispatch on a model one tier higher; after round 5 stop and report what is open.
4. The number of concurrent subagents follows the user's choice in the orchestrator's Agent budget question; dependent tasks run in order.
5. After the last task run each touched package's filtered type check once, then the final review (section 4).

### 3b. Inline or one coder

1. Read the whole plan first; raise gaps or contradictions with the user before editing, not midway.
2. Do the tasks in order: failing test, minimal implementation, explicit-path commit. Mark each done as you finish it.
3. Stop and ask when a task is blocked, a test fails for an unexpected reason, or the plan is wrong. Never guess past a blocker.
4. After the last task run each touched package's filtered type check once, then the final review (section 4).

## 4. Request a review (after the last task, before opening the PR)

1. One whole-branch `leo-reviewer` pass on opus over the whole diff against the spec: it applies the backend, copy and secrets checklists the diff needs.
2. Give it the diff and the stated requirement (and the plan/spec path), not your conclusion, so the read is not anchored on yours.
3. Fix or answer every finding before opening the PR; list what you skipped and why.

## 5. Receive a review (human or bot comments)

1. Read all the feedback before acting on any of it.
2. Verify each point against the code before implementing: is it true, is it in scope, does it break something else? Push back with evidence when it is wrong.
3. Ask when any item is unclear, before implementing the related ones; never implement a guess.
4. Fix one item at a time and re-run the affected tests. No performative agreement ("great catch") and no drive-by changes beyond what was raised.

## 6. Finish the branch (work done, checks green)

1. Confirm the filtered type checks and the affected tests passed in this session.
2. On a feature branch, "done" means pushed. Open the PR as a draft against the right base (verify with `gh pr view --json baseRefName`), then mark it ready only when CI should run.
3. Merging into a shared branch (the Orchestrator section's `Base branch`, and `Integration branch` or `Release branch` when set) needs consent in the current turn; wait for green CI, then squash. A promotion PR is the user's to merge.
4. After merge: delete the remote and local branch, remove the worktree, stop any servers started from it, and, when the Orchestrator section sets an Integration branch, back-port the base branch to it in the same session. Details in `leo-git-and-release-workflow`.

## 7. Write or change a skill

1. A skill earns its place only if a session got something wrong without it. Write the failure first, then the smallest rule that prevents it; check that it fails without the skill and passes with it.
2. The `description` says when to use it (symptoms and triggers), never what the skill does.
3. One topic per skill, rules as one-line bullets with the why, details in `references/`. Scripts a skill needs ship inside the plugin and are called through `${CLAUDE_PLUGIN_ROOT}`.
4. Name it `leo-<topic>` and add it to the README. Weigh its always-loaded cost first (`leo-skill-installation`).
