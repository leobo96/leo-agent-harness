---
name: leo-agent-working-style
description: Use when a request is ambiguous or large, when answering or reviewing in chat, writing a spec or plan, spawning subagents, before a costly operation, for anything scheduled, headless or cloud-run, or when weighing adding a skill, rule or always-loaded instruction.
---

# Agent working style

## Token discipline
- **Name the model on every dispatch** (`haiku` mechanical, `sonnet` integration and per-task review, `opus` architecture and whole-branch review). Never override a model an agent definition pins.
- **Minimize fan-out**: one scoped Explore over several overlapping ones.
- **Read narrow ranges** (offset/limit) and use narrow Grep/Glob; never re-read a just-edited file.
- **Estimate cost and offer a cheaper scoped option** before big operations (full rebuilds, deep passes, large fan-outs).
- **Suggest /clear at task boundaries**; /compact after a push.

## Working with requests
Request conduct (proactivity, stated requirements, decisions, ambiguity, defects, waivers) is in `references/conduct.md`: read it before acting on an ambiguous or large request.
- **Don't ask for confirmation the harness would auto-approve in bypass mode** (running a command, writing a file, picking among independent targets; adding a new dependency is not covered, see `leo-engineering-principles`). Ask only for real ambiguity, destructive or outward actions, and the explicit gates (the 5-bullet plan then "go", merge or push to a shared branch, report-then-wait on bugs).
- **For a topic spanning subsystems, read the plan or doc named in the request before choosing a target**; a truncated `ls` can hide it.
- **Check the skill list before a task and invoke the matching skill**, never the underlying MCP or CLI: house style lives in the skill.
- **New rules go to the personal config file by default** (vocabulary keys follow `leo-vocabulary`: repo CLAUDE.md by default). A rule enters the plugin only through `leo-add-rule`, and a project or team file only on an explicit "project/repo/team". Default a memory to delete or keep-personal; fold into an existing doc before proposing a new skill.

## Output and documents
- **Chat replies: TL;DR first, then themed headings** (root cause / changes / tests / deviations / outstanding), not chronology. One-theme answers skip headings.
- **Specs and plans have two parts**: Part 1 for the engineer (new files, changed files with risk, what to watch, under a screen, never a feature pitch), Part 2 for agents (reasoning, evidence, rejected options). Write Part 2 first, distil Part 1; plans open as `leo-engineering-principles` → `references/authoring-and-conduct.md` says (Summary first).
- **Never commit plan, spec or design markdown**; skip any skill step that says to, and don't ask.
- **On a one-to-three-word design correction** ("keep label", "progress"), state in one line which side is the source of truth (canvas or component) and the literal reading, then make the minimal edit.

## Other skills
- **Dispatching 2+ agents in parallel, a multi-module audit, or a migration fan-out:** read `references/subagents.md` § Parallel dispatch.
- **Anything scheduled, headless or cloud-run:** read `references/unattended-workflows.md` first.
- **Destructive, long-running or background commands, env files, hook scripts:** `leo-shell-safety`.
- **A disabled plugin whose workflow the task needs (for example Sentry, Vercel, Slack, PostHog):** say which plugin it is and ask the user to enable it, or read the matching SKILL.md by its path.

## References
- `references/conduct.md`: request conduct.
- `references/subagents.md`: briefing and verifying subagents, async vs foreground, fan-out limits, final whole-branch review.

## Also covers
- **Scheduled, headless or cloud-run work:** Before writing the spec for anything scheduled, headless or cloud-run: read `references/unattended-workflows.md`.
- **Weigh adding a skill, plugin, MCP server or rule:** When weighing adding a plugin, skill, MCP server, rule or always-loaded instruction: read `references/skill-installation.md`.
