# 3. Implement: choose the mode, then run it (after the plan has the user's "go")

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
