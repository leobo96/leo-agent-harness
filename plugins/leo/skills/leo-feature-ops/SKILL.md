---
name: leo-feature-ops
description: Use when a feature with a PRD page has to become or stay tracker work - milestones, one macro issue per milestone, sub-issues, triage, due dates, the project description - or when the PRD page version changed and Linear must follow. Invoked as /leo-feature-ops, optionally with the PRD page link or the Linear project.
---

# leo-feature-ops: from decided specs to tracker work

The **PRD page** built by [`leo-feature-strategy`](../leo-feature-strategy/SKILL.md) is the source of truth; Linear mirrors it. This skill owns everything in Linear and nothing on the page: it **reads** the page and its decisions, never edits them. A product question found here goes back to `leo-feature-strategy`, not into an issue.

Product work, done by the main session (not coders). Issue text in the repo's `Issue language` (else English); this skill in English. The tool is the repo's `Tracker` key; Linear's calls and traps are in `references/linear.md`. Load `leo-create-linear-issue` before creating or editing any issue (two parts, Italian, file → change → risk table).

## 0. Find the state

1. **Locate the feature**: the page link or the Linear project from the argument; otherwise ask once. The page link is in the project resources; the project is in the page's info block.
2. **Read**, in parallel: the page (Artifact `read`) and its decisions (`ArtifactData` `list` on `decisions`), the project (`get_project` with resources), its milestones (`list_milestones`), its issues (`list_issues` with `project`, fields `parentId`, `projectMilestone`, `dueDate`, `status`).
3. Say in one line which stages run: 1 runs when the project has no milestones or the page changed the plan; 2–5 run when the page version is newer than the one the project description cites.

## 1. Propose the milestones, confirm, then create
This section moved to `references/milestones.md`. Read it before working on this topic.

## 2. Macro issues and sub-issues

- **Macro issue per milestone**: TL;DR with the milestone, its gate and what comes before and after; sub-issue table listing every direct child (issue, what, due); what needs a decision; verification for the milestone; the agent part lists the milestone order and the decisions the children implement. Write issue IDs as plain `DEV-…` text in a full rewrite; Linear stores them as tags, so patches on rows that contain IDs fail or garble the table.
- **A new requirement** becomes a child of the macro of the milestone it belongs to, never a child of another child.
- **Sub-issues** split by package (backend, frontend), each with its due date. Work due before launch gets its own small sub-issue.
- **A new decision from the page** changes issues: update the affected rows with a patch, or comment in two parts on issues someone is working on.

## 3. Triage

Every project issue against the current page version: needs an update (comment in two parts), due date unrealistic (propose, then set), human-only status wrong (tell the user, never change it), no change.

## 4. Project

Description starts with «PRD corrente» (link and version), a table of what changed, the milestone table with macro issues; summary updated; page link in resources.

## 5. Build handoff

Implementation leaves this skill: the orchestrator sizes each sub-issue (tier S, M, L) and routes it to coders, milestone by milestone. UI work goes through the repo's UI decision skills; tracking through `leo-tracking-audit`; release through the repo's ship and promotion skills (`leo-promote`).

## Linear mechanics that bite

This section moved to `references/linear.md` (includes: issue-ID tags break patches, milestones and resource labels cannot be reordered or renamed by the MCP, human-only statuses, folding issues that already have children). Read it before editing Linear issues.
