---
name: leo-prototype-feature
description: Use when asked to prototype a page or feature from meeting notes or requirements as a decision aid, when screens need A/B/C variants and a vote, or for reference designs (for example Mobbin or Refero) for a UI element before building.
---

# Prototype a feature

Keys: `Design system artifact`, `Design system doc`, `Decision page name`, `UI decisions folder`, `UI decision skill`, `Issue language`, `Tracker`. One undefined: `leo-vocabulary`.

The output is a Design-type Artifact canvas. The goal is usually *alignment*, not a
build spec: the team looks at it, argues, and the requirements change. Optimize for
"every decision is visible and arguable", not for pixel fidelity to a future build.

## The sequence

1. **Extract requirements. Do not design.**
2. **Resolve contradictions with the user, one round per dependency layer.**
3. **Grill before drawing** — the whole open frontier, with recommendations.
4. **Anchor on the real design system** before writing any markup.
5. **Build the canvas.** One artboard per page state.
6. **Expect the brief to change after they see it.** This is the point.

Do not compress 1–3 into "I'll just build something and we'll iterate". A prototype
built on an unresolved contradiction gets rebuilt from scratch.

## 1. Extraction

Separate three things the source blends together:

- **Decisions** — stated as settled.
- **Requirements** — what it must do.
- **Open questions** — often marked in the source with `(?)`, "optional", "over-engineering", or a conditional clause.

Never silently promote an open question to a requirement. Number the requirements so
later rounds can say "R14 is gone" instead of re-describing it.

**Traps in real notes:**

- **The same rule stated twice, differently.** Take the fuller version, flag the
  discrepancy. (A bullet said one threshold; a paragraph below gave a different one per case. The paragraph was right.)
- **Gated requirements.** "This only makes sense if we build X" — if X is cut, the
  gated item goes with it. Surface the dependency; don't list both flat.
- **Typos that invert meaning.** "notify me when the balance rises *below* this
  threshold" means above. Note it, don't propagate it.
- **Rejections recorded as items.** Something followed by "overcomplication" is a
  *no*, not a requirement.
- **Deferrals to current behavior.** "Same fields as today", "the current ones" —
  these are the only places worth reading code during extraction. Dispatch one scoped
  agent; don't survey the whole subsystem.
- **Empty headers.** Sections with nothing under them are incomplete notes. Say so
  rather than inventing content.

## 2. Contradictions

When an answer collides with an earlier decision, say so before building on it. A
later instruction usually supersedes an earlier one — but confirm rather than assume,
and never quietly drop the earlier decision.

When the user reverses something the meeting decided with a stated rationale, apply
their version, mark it as revised post-kickoff, and note what the original rationale
was. They may not remember the meeting said the opposite.

## 3. Grilling

Ask the whole frontier in one round, numbered, each with a
recommendation. Respect dependency order — a question whose answer depends on another
open question belongs in a later round.

**Dispatch scouts for facts while asking.** Questions about the existing design
language don't block questions about information hierarchy. Run them in parallel.

**When a scout finds something that contradicts a user answer, say so and build both.**
(They chose chart-at-bottom; the two closest products put it on top. Built their
version, added the alternative as a third artboard. Seeing it beat arguing about it.)

**When the user picks options that combine badly, flag it before building.** Two
answers can each be reasonable and still leave a column with one number in it.

## 4. Anchor on the real design system
Read `references/design-system-anchor.md` before working on this topic.

## 5. The action-queue page shape
Read `references/action-queue-page.md` before working on this topic.

## 6. Canvas mechanics
Read `references/canvas-setup.md` before working on this topic.

- One artboard per **page state**, not per variant of the same state: default,
  empty/calm, and any state reached by a control (e.g. the excluded-accounts screen).
  Link them with `<a href="Other.dc.html">` so they click through in Play.
- When the brief is "show what the user can do", put the page in a left column and
  **every flow sheet open** in a right column, two sub-columns. Nobody clicks through
  twelve sheets to review them.
- **Sheets are not a substitute for a state.** If a control opens a whole screen,
  draw the screen.
- **Check div balance after any scripted edit** — count opens against closes inside
  `<x-dc>` before publishing. Removing a wrapper with `sed`/`replace` orphans a
  closing tag and the artboard renders wrong.
- **Content overflowing the frame is silently cut.** Set the artboard height from the
  content; if the editor auto-fits to a different height, the content was overflowing.
- **The user edits the canvas live.** Re-read `canvas.json` immediately before every
  publish and merge onto what it holds now. A publish that fails on a conflict is
  telling you they moved something.

- **A canvas comment is a review request:** apply it, publish, reply, then resolve the thread. The auto-reply is a promise, so post a correction when you did something different.

## What to say when handing it over

Lead with what changed and why, in the `Issue language`. Then: **name the pieces you are not convinced by**. A prototype handed
over with "the chart is the part I'd cut if testing doesn't back it" gets a better
conversation than one presented as finished.

Keep a running list of genuinely open questions across rounds and restate the ones
still open. They do not get answered just because a new round started.


## Deciding between variants
When the team must pick between variants, run the vote loop in `references/vote-loop.md` (its vote capture is in `references/capture-vote.md`): one canvas for every variant and the decided flow, one vote page for every choice, per batch of surfaces until the `Decision page name` page shows every screen the build issues need. It sits between `leo-feature-strategy` (the PRD with decided rules) and `leo-feature-ops` (the build issues).

## Also covers
- **Design references:** When asked for reference designs for a UI element or screen: read `references/design-refs.md`.
- **Reference-first research method:** When designing new screens, redesigns or landing pages from references: read `references/research-method.md`.
