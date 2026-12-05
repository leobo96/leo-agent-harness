# 1. Propose the milestones, confirm, then create

The default plan has six milestones, in this order, each with **one macro issue** (names in the `Issue language`):

| # | Milestone | What goes in it | Gate |
|---|---|---|---|
| 1 | Specs | spec and decision work: the PRD, open decisions, research, the codebase study | every card decided |
| 2 | Backend: commands and rules | domain commands and rules: state changes, validations, invariants, checkout | before Design, so screens are designed on fixed rules |
| 3 | Design | every user-visible choice voted through the repo's UI decision skill | after 2 |
| 4 | Frontend and the rest of the backend | pages, **the queries the pages read** (shaped by the voted design), jobs, scheduled sends, notifications, tracking, emails, CRM tags, payment setup in code | after 3 |
| 5 | Launch | manual setup outside code, promotion to production, a real check in production for each release | after 4 (one row per release date) |
| 6 | Follow-up | after launch: reminders, rewards, refunds, internal views, measurement, data deletion | after 5 |

Rules behind the split:
- **Queries come after Design.** What a page reads is decided by the voted screen; designing the query first means rewriting it. Before Design the backend builds only commands and rules.
- **Mixed issues are split** along that line: commands and rules stay in milestone 2; queries and non-API backend (jobs, sends, events, cleanup) move to a new issue in milestone 4. The old issue keeps its numbering with a line per moved point («moved to <KEY>-…»).
- A milestone with no work is dropped, not created empty.

**Confirm before writing.** Show the proposal (milestone, target date, macro title, the issues that would move in, the issues to split) and ask with AskUserQuestion: «Create as proposed (Recommended)», «Change names or dates», «Change the split», «Skip milestones». Create nothing until the user picks. When milestones already exist, propose only the difference.

Then create in this order: milestones (`save_milestone` with target date and a one-line description of what belongs there), macro issues (one per milestone), placement of existing issues (`parentId` + `milestone`), splits. Never set a `Human-only statuses` value yourself.

**Exactly one macro issue per milestone, no nesting.** Every other issue in a milestone is a direct child of that milestone's macro. An existing issue that acts as a macro (it has children) is folded during placement:
1. its children are re-parented to the macro of the milestone each child belongs to;
2. its useful content (decisions, verification, related issues, research) moves into that macro's description, agent part, under «From <KEY>-… (merged here on <date>)»;
3. it gets a prepended note «merged into <KEY>-…» and is marked `duplicateOf` the macro (Duplicate is not a human-only status). A completed former parent just loses its children and stays where it is.

Say in the confirmation which issues will be folded, so the user sees it before anything moves.
