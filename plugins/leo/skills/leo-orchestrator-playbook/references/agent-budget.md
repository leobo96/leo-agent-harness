# Agent budget: the "Implement myself" option

Moved verbatim from the orchestrator agent; the rules are unchanged.

- **Implement myself (no subagents):** do all the work yourself in this session, task by task, with no coder or reviewer dispatch, but under the same rules the agents follow: load `leo-coder-workflow` and the stack skills the matching coder preloads, red-first, the narrow checks, the coder's report format; then review your own diff by reading the `leo-reviewer` agent file and applying the checklists the diff needs, and report what you checked. At tier L this means `superpowers:executing-plans` (inline) instead of `subagent-driven-development`. When the work is small (one module or plan of a few short tasks, a handful of files, no parallel work), at either tier, make this the recommended option, first in the list, instead of Best config, with a one-line reason. For auth, secrets or schema changes recommend Best config so a separate reviewer runs.
