---
description: Author a Linear issue in two parts (engineer view, then agent context) using the Linear MCP. Language and team come from the parent issue or the repo.
---

# Create Linear Issue

How to author Linear issues via the **Linear plugin** MCP server (`plugin:linear:linear`, backed by `https://mcp.linear.app/mcp`).

## Prerequisite: server must be connected

The plugin ships the MCP server but it is OAuth-gated and does not auto-connect. Before authoring, confirm Linear tools are available (e.g. `create_issue`, `get_issue`, `update_issue`, `list_teams`, `list_projects`). If none are present:

1. In the terminal, run `/mcp` to find the Linear server's current state.
2. Connect it there so the OAuth browser flow can complete — this must happen interactively in the terminal, not from within a chat turn.
3. Re-run once the server shows as connected.

Tool names below (`get_issue`, `create_issue`, …) are Linear's official remote-MCP tools; use whatever exact names the connected server exposes.

## Defaults from context

- **Inherit team / project / assignee / cycle from the parent** issue or PR. A follow-up split from `<TEAM>-NNN` lands on the same team + project; assignee `"me"` unless told otherwise. Read the parent (`get_issue`) before creating.
- **Link the source PR** via `links: [{ url, title }]` and the parent issue via `relatedTo: ["<TEAM>-NNN"]`. Don't fabricate a `relatedTo` when there's no genuine parent/PR — omit it (or ask) rather than link a loosely-related recent issue; a misleading relation is noise.
- **Priority**: deferred polish/follow-up = Medium even when the parent was High. Don't inherit priority blindly.
- **Title states the user goal, in plain language.** Someone who never worked on the feature must understand who benefits and what changes: "Customers who bought only the plan can change their email and find their invoices", not "Plan-only settings gating". Name the person (customer, advisor, buyer) and the outcome, not the mechanism. No internal jargon (KPI, engine, wrapper, anchor, read model, allowlist, gating), no file or function names, no audit codes. Keep any existing prefix (`[ROADMAP]`). When renaming old issues, change only the title.

## Structure

### Two audiences, two parts — always

Every issue description AND every substantive comment is split in two:

```markdown
<engineer-facing body — see below>

---

# ⚙️ FOR AGENTS

> Contesto completo, ragionamento ed evidenze. Il developer può saltarlo:
> tutto ciò che serve per decidere sta sopra.

<everything an implementing agent needs>
```

**Never use `<details>`/`<summary>`.** Linear's editor stores raw HTML verbatim and shows it
as literal text — the block does not collapse, and the reader gets `<summary><b>…` on screen.
A top-level `#` heading plus a blockquote is the separator that actually renders, and Linear's
outline panel makes it one click to jump past.

**Part 1 is written for a software engineer keeping an eye on the codebase**, not for a
stakeholder. It answers: what new files appear and where, which EXISTING files change and how
risky each one is, what to watch for, what breaks if it's wrong. A `file → change → risk`
table is its core. It is NOT a feature summary or a "what this does for users" pitch.

Apply the `i-have-adhd` shape to it: lead with the concrete, tables over prose, numbered build
order, concrete time estimates, ≤5 items per list, no preamble, no closing pleasantries.
Readable standalone in under a minute.

**Part 2** carries what an agent needs and a human may skip: interfaces between tasks, global
constraints, prod evidence, rejected alternatives, verified API shapes, reasoning behind the
task split. Length is fine here.

Same split for comments: engineer-facing body, `---`, then the `# ⚙️ FOR AGENTS` heading.

### Within the visible body

- **TL;DR first.** Lead with a plain-language `## TL;DR` (what's wrong, what this fixes, scope boundary), then a `---`, then the detailed body. A non-author should grasp the issue from the TL;DR alone.
- **Code-anchor the scope.** Name exact file paths (and approx line numbers) for each change; quote the current shape (schema/type/snippet) so the issue is executable without re-discovery. Mark what already shipped under "do not redo".
- **Never reference a local-only file.** Plans, specs and findings under `.claude/plans/` are gitignored and exist only on the author's machine, so a path to one is dead for every other reader — and for an agent on a fresh clone. **Inline the content the issue needs** instead. If a document is genuinely too big to inline, summarise its load-bearing claims in the agent section and say the detail was not carried over; never point at a path nobody else can open. The same goes for scratch dirs, `/tmp`, and anything under a home directory.
- Standard sections: Context → Scope → Acceptance criteria → Verification. Add Back-compat / Open questions when relevant.
- **Say plainly what needs the developer's decision**, in its own section. An issue that hides a blocking question inside prose gets it missed.

## Splitting follow-ups

- Prefer **independent issues over a blocking chain.** When two issues share prerequisite ("common") work, make ONE issue fully own that shared change so both can land in any order — don't create issue B `blockedBy` issue A just to share a schema edit.
- Note the single shared touchpoint explicitly (e.g. "both touch `profile.fact.ts` — whichever lands first owns it, the other reuses") to flag the merge-race.
- Use `relatedTo`, not `blocks`/`blockedBy`, unless there's a true hard ordering dependency.

## Language

- **Write in the language of the parent issue**, else the language the repo's CLAUDE.md names for issues, else English. This covers the TL;DR, all prose, comments and replies of both parts; only code tokens stay in English (file paths, identifiers, enum values, schema names, commands).
- **The separator heading is localized too**: `# ⚙️ FOR AGENTS` in English, `# ⚙️ PER GLI AGENTI` in Italian.
