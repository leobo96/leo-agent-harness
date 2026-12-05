# Structure, Splitting follow-ups

## Structure

### Two audiences, two parts — always

Every issue description AND every substantive comment is split in two:

```markdown
<engineer-facing body — see below>

---

+++ ⚙️ FOR AGENTS

> Full context, reasoning and evidence. The developer can skip it:
> everything needed to decide is above. (Translate the title and this line into the Issue language.)

<everything an implementing agent needs>

+++
```

**The agent part is a collapsible `+++ title` ... `+++` block, never `<details>`/`<summary>`.** Linear's editor
turns `+++ Title` into a collapsible section (closed by `+++` on its own line), while raw HTML is stored verbatim
and shows as literal text. The `leo-guard-linear-issue-body` hook denies a new issue without the `+++ ... AGENTS`
(or `AGENTI`) block, and denies `<details>`/`<summary>`. A top-level `#` heading is not accepted in its place.

**Part 1 is written for a software engineer keeping an eye on the codebase**, not for a
stakeholder. It answers: what new files appear and where, which EXISTING files change and how
risky each one is, what to watch for, what breaks if it's wrong. A `file → change → risk`
table is its core. It is NOT a feature summary or a "what this does for users" pitch.

Shape the engineer part so a reader can act on it: lead with the concrete, tables over prose, numbered build
order, concrete time estimates, ≤5 items per list, no preamble, no closing pleasantries.
Readable standalone in under a minute.

**Part 2** carries what an agent needs and a human may skip: interfaces between tasks, global
constraints, prod evidence, rejected alternatives, verified API shapes, reasoning behind the
task split. Length is fine here.

Same split for comments: engineer-facing body, `---`, then the `+++ ⚙️ FOR AGENTS` block.

### Within the visible body

- **TL;DR first.** Lead with a plain-language `## TL;DR` (what's wrong, what this fixes, scope boundary), then a `---`, then the detailed body. A non-author should grasp the issue from the TL;DR alone.
- **Code-anchor the scope.** Name exact file paths (and approx line numbers) for each change; quote the current shape (schema/type/snippet) so the issue is executable without re-discovery. Mark what already shipped under "do not redo".
- **Never reference a local-only file.** Plans, specs and findings under the `Plans folder` are gitignored and exist only on the author's machine, so a path to one is dead for every other reader — and for an agent on a fresh clone. **Inline the content the issue needs** instead. If a document is genuinely too big to inline, summarise its load-bearing claims in the agent section and say the detail was not carried over; never point at a path nobody else can open. The same goes for scratch dirs, `/tmp`, and anything under a home directory.
- Standard sections: Context → Scope → Acceptance criteria → Verification. Add Back-compat / Open questions when relevant.
- **Say plainly what needs the developer's decision**, in its own section. An issue that hides a blocking question inside prose gets it missed.

## Splitting follow-ups

- Prefer **independent issues over a blocking chain.** When two issues share prerequisite ("common") work, make ONE issue fully own that shared change so both can land in any order — don't create issue B `blockedBy` issue A just to share a schema edit.
- Note the single shared touchpoint explicitly (e.g. "both touch `profile.fact.ts` — whichever lands first owns it, the other reuses") to flag the merge-race.
- Use a plain relation (Linear: `relatedTo`), not `blocks`/`blockedBy`, unless there's a true hard ordering dependency.
