---
name: leo-create-linear-issue
description: Use when authoring a tracker issue in two parts (engineer view, then agent context); tracker, key and language come from the parent issue or the repo's Orchestrator section, with Linear MCP specifics when the Tracker is Linear.
---

# Create Issue

How to author issues in the repo's tracker. The `Tracker` (e.g. Linear, Jira, GitHub Issues), its `Tracker key` (the issue-id prefix) and the `Issue language` come from the `## Orchestrator` section of the repo's CLAUDE.md; when one is unset, ask the user once via AskUserQuestion and suggest saving the answer under that key.

## Prerequisite: tracker tools must be connected

Before authoring, confirm the tracker's tools (or CLI) are available: create, read and update an issue, list teams and projects. If none are present, tell the user to connect them interactively, then re-run.

### If the Tracker is Linear

Use the **Linear plugin** MCP server (`plugin:linear:linear`, backed by `https://mcp.linear.app/mcp`). The plugin ships it but it is OAuth-gated and does not auto-connect:

1. In the terminal, run `/mcp` to find the Linear server's current state.
2. Connect it there so the OAuth browser flow can complete — this must happen interactively in the terminal, not from within a chat turn.
3. Re-run once the server shows as connected.

Tool names below (`get_issue`, `create_issue`, …) are Linear's official remote-MCP tools; use whatever exact names the connected server exposes.

## Defaults from context

- **No parent and no named project: ask which project** via AskUserQuestion, `Chores` recommended first (the user accepted it about 95% of the time, but wants the question).
- **Inherit team / project / assignee / cycle from the parent** issue or PR. A follow-up split from `<KEY>-NNN` (the `Tracker key`) lands on the same team + project; assignee `"me"` unless told otherwise. Read the parent (`get_issue`) before creating.
- **Link the source PR and the parent issue** (Linear: `links: [{ url, title }]` and `relatedTo: ["<KEY>-NNN"]`). Don't fabricate a relation when there's no genuine parent/PR — omit it (or ask) rather than link a loosely-related recent issue; a misleading relation is noise.
- **Priority**: deferred polish/follow-up = Medium even when the parent was High. Don't inherit priority blindly.
- **Title: an action verb plus the outcome, in plain language, short enough to scan on a board.** Start with the verb, in the `Issue language` ("Let customers who bought only the plan change their email"). Someone who never worked on the feature must understand who benefits and what changes: name the person (customer, advisor, buyer) and the outcome, not the mechanism ("Plan-only settings gating" is wrong). No internal jargon (KPI, engine, wrapper, anchor, read model, allowlist, gating), no file or function names, no audit codes.
- **A title never carries state.** No "verified on staging", "merged", "still closed", counts or dated outcomes: the status field and the comments say that. A title has no reason to change while the issue is open.
- **Keep the existing prefix** (for example `[FEATURE]` or `Feature name:`). Aim for under about 100 characters. When renaming old issues, change only the title and leave one comment with the old title.

## Rules that keep issues from going stale

Drawn from Linear's own method pages and community practice (Linear "Write issues not user stories", parent/sub-issue docs, bug-report templates). Apply them to every issue and comment.

1. **The description says what the issue is and has no reason to change.** Goal, scope, acceptance criteria. Never the issue's status, progress, "state at <date>", open/closed tables or counts that move. Before writing a line ask: does it have a reason to change? If yes it goes in a comment.
2. **Comments are the log.** Status moves, evidence, decisions and test results go in comments, one per change. Put the decision itself in the comment, not only in a chat thread.
3. **Title: verb first, the outcome, no state, short enough to scan on a board.** It must still name who benefits (see the Defaults section).
4. **One task and one outcome per issue.** If the body needs several unrelated sections, split it. A parent issue only groups its children.
5. **For an issue written for someone else, describe the problem, not the solution** in the visible part; the agent part may anchor scope in files (`references/structure-and-splitting.md`). The assignee picks the approach.
6. **Acceptance criteria are yes/no and about the outcome**, not the implementation. Skip them for small obvious tasks. A bug lists environment, reproduction steps, expected and actual behaviour, one defect per issue.
7. **A parent's description lists its children by key and says what the group is.** The children carry the status; never copy it into the parent. A parent closing completes its children, so list them before and after.
8. **Keep statuses few.** Nuance goes in comments or project updates, not in new statuses.
9. **Agent detail goes in a collapsible `+++ ⚙️ FOR AGENTS` block** below the `---` separator, closed by `+++` on its own line, never in the visible body. The `leo-guard-linear-issue-body` hook denies a new issue without it.

## Structure and related sections

Read `references/structure-and-splitting.md` before working on this topic.

## Language

- **Write in the language of the parent issue**, else the `Issue language` key of the repo's Orchestrator section, else English. This covers the TL;DR, all prose, comments and replies of both parts; only code tokens stay in English (file paths, identifiers, enum values, schema names, commands).
- **The block title and its blockquote are localized too**: `+++ ⚙️ FOR AGENTS` in English, translated into the Issue language otherwise (e.g. `+++ ⚙️ PER GLI AGENTI` in Italian). The hook accepts `AGENTS` or `AGENTI` in the title.

## Updating an existing issue

Read `references/updating-issues.md` before changing any existing issue.
