---
name: leo-px-feature-ops
description: Use when a Plannix feature with a PRD page has to become or stay Linear work - milestones, one macro issue per milestone, sub-issues, triage, due dates, the project description - or when the PRD page version changed and Linear must follow. Invoked as /leo-px-feature-ops, optionally with the PRD page link or the Linear project.
---

# leo-px-feature-ops: from decided specs to Linear work

The **PRD page** built by [`leo-px-feature-strategy`](../leo-px-feature-strategy/SKILL.md) is the source of truth; Linear mirrors it. This skill owns everything in Linear and nothing on the page: it **reads** the page and its decisions, never edits them. A product question found here goes back to `leo-px-feature-strategy`, not into an issue.

Product work, done by the main session (not coders). Issue text in Italian; this skill in English. Load `leo-create-linear-issue` before creating or editing any issue (two parts, Italian, file → change → risk table).

## 0. Find the state

1. **Locate the feature**: the page link or the Linear project from the argument; otherwise ask once. The page link is in the project resources; the project is in the page's info block.
2. **Read**, in parallel: the page (Artifact `read`) and its decisions (`ArtifactData` `list` on `decisions`), the project (`get_project` with resources), its milestones (`list_milestones`), its issues (`list_issues` with `project`, fields `parentId`, `projectMilestone`, `dueDate`, `status`).
3. Say in one line which stages run: 1 runs when the project has no milestones or the page changed the plan; 2–5 run when the page version is newer than the one the project description cites.

## 1. Propose the milestones, confirm, then create

The default plan has six milestones, in this order, each with **one macro issue**:

| # | Milestone | What goes in it | Gate |
|---|---|---|---|
| 1 | Specifiche | spec and decision work: the PRD, open decisions, research, the codebase study | every card decided |
| 2 | Backend: comandi e regole | domain commands and rules: state changes, validations, invariants, checkout | before Design, so screens are designed on fixed rules |
| 3 | Design | every user-visible choice voted through `px-ui-decision` | after 2 |
| 4 | Frontend e resto del backend | pages, **the queries the pages read** (shaped by the voted design), jobs, scheduled sends, notifications, tracking, emails, CRM tags, payment setup in code | after 3 |
| 5 | Lancio | manual setup outside code, promotion to production, a real check in production for each release | after 4 (one row per release date) |
| 6 | Follow-up | after launch: reminders, rewards, refunds, internal views, measurement, data deletion | after 5 |

Rules behind the split:
- **Queries come after Design.** What a page reads is decided by the voted screen; designing the query first means rewriting it. Before Design the backend builds only commands and rules.
- **Mixed issues are split** along that line: commands and rules stay in milestone 2; queries and non-API backend (jobs, sends, events, cleanup) move to a new issue in milestone 4. The old issue keeps its numbering with a line per moved point («spostato in DEV-…»).
- A milestone with no work is dropped, not created empty.

**Confirm before writing.** Show the proposal (milestone, target date, macro title, the issues that would move in, the issues to split) and ask with AskUserQuestion: «Create as proposed (Recommended)», «Change names or dates», «Change the split», «Skip milestones». Create nothing until the user picks. When milestones already exist, propose only the difference.

Then create in this order: milestones (`save_milestone` with target date and a one-line description of what belongs there), macro issues (one per milestone), placement of existing issues (`parentId` + `milestone`), splits. Never change a status yourself.

**Exactly one macro issue per milestone, no nesting.** Every other issue in a milestone is a direct child of that milestone's macro. An existing issue that acts as a macro (it has children) is folded during placement:
1. its children are re-parented to the macro of the milestone each child belongs to;
2. its useful content (decisions, verification, related issues, research) moves into that macro's description, agent part, under «Da DEV-… (confluita qui il <date>)»;
3. it gets a prepended note «confluita in DEV-…» and is marked `duplicateOf` the macro (Duplicate is not a human-only status). A completed former parent just loses its children and stays where it is.

Say in the confirmation which issues will be folded, so the user sees it before anything moves.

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

Implementation leaves this skill: the orchestrator sizes each sub-issue (tier S, M, L) and routes it to coders, milestone by milestone. UI work goes through `px-brief-ui`, `px-ui-decision` and `px-ui-done`; tracking through `leo-px-tracking-quality`; release through `leo-px-ship` and `leo-px-promote`.

## Linear mechanics that bite

| Symptom | Fix |
|---|---|
| `#1` in an issue table became a link to an unrelated PR | write "Punto 1", never `#n` |
| A patch fails with "not found" around an issue ID | issue IDs are stored as `<issue …/>` tags: `get_issue`, copy the stored text, anchor on plain text, or rewrite the whole description |
| A new milestone shows last | the MCP cannot reorder milestones: tell the user to drag it into place |
| The resource label still shows an old version | the MCP cannot rename resources: tell the user to rename it |
| An issue's status should be Done or Released Prod | human-only: say so, change it only if the user asks |
| An issue already has its own children | fold it into the milestone's macro (stage 1): children re-parented, content moved, marked duplicate |
| A patch on a table row with issue IDs garbles the table | rewrite the whole description instead of patching it |
