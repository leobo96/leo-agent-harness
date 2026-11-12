---
name: leo-prototype-feature-page
description: >
  Turn meeting notes or a raw feature brief into a Design-canvas prototype that shows
  what a user can DO. Covers requirement extraction, the grill-before-you-draw loop,
  anchoring on the real design system, and the action-queue page shape. Use when asked
  to prototype a page or feature from notes, a kickoff doc, or a list of requirements —
  especially when the prototype is a decision aid, not a build spec.
---

# Prototyping a feature page from notes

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
- **Open questions** — often marked in the source with `(?)`, "opzionale",
  "sovracomplicazione", or a conditional clause.

Never silently promote an open question to a requirement. Number the requirements so
later rounds can say "R14 is gone" instead of re-describing it.

**Traps in real notes:**

- **The same rule stated twice, differently.** Take the fuller version, flag the
  discrepancy. (A bullet said "alert over 100k"; a paragraph below said "100k single
  / 200k joint". The paragraph was right.)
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

Use the `grilling` skill. Ask the whole frontier in one round, numbered, each with a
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

**Before writing markup**, check whether a design system Artifact exists
(`action: "list"`, `type: "Design System"`). If not, extract the real tokens from the
codebase with one scoped agent, and offer to create the design-system Artifact so the
next prototype starts anchored.

Ask the agent for **values, not component names**: hexes per ramp stop, the type
preset table with resolved size/weight/color, spacing and radius scales, and the
actual font stack plus any font-feature settings.

**Traps:**

- **A committed `tokens.json` may be a stale export.** Check whether the live CSS
  disagrees; prefer the source the app actually compiles.
- **Font feature settings are part of the look.** Inter with `cv01`/`ss03` and Inter
  without them are visibly different typefaces. Missing these is the most common way
  a mock reads as not-the-product.
- **A pillar/domain color ramp may exist.** A cash page is green because cash is
  green, not because green was picked.
- **Check contrast numerically, don't eyeball it.** Compute ratios. A repo can ship
  feedback text one stop too light; if so, record both the shipped and the accessible
  value and say which is which.
- **Three tints of one hue that all clear 3:1 on white usually don't exist.** A
  categorical scale varies hue, not just lightness — and never red against green.

## 5. The action-queue page shape

The shape that survived review, for a page whose job is "what can I do here":

```
Header      title · quiet reference figure · [state link] [primary add]
Da sistemare  ONLY items with a real problem AND an action that closes it
Suggerimenti  optional things, grey, one line, link not button
Lista         the content. reference, not a control panel
Grafico       only if it has one stated job
```

**The rules that produced it** — apply them as tests, not as style:

- **A KPI exists only if an action that fixes it exists.** Total balance, account
  count, allocation breakdown: no action, cut them.
- **No "all ok" state.** An empty queue disappears; the space is not refilled with a
  green panel or a zero counter. The page just gets shorter.
- **Optional ≠ broken.** An item that can't be resolved ("set thresholds") does not
  belong in a queue called "to fix" — it teaches people to ignore the queue,
  including the real alarms. Demote it to a suggestion line.
- **The list is information.** Once a queue owns the alarms, the rows must not repeat
  them: no tinted backgrounds, no filled badges, no per-row buttons. A small dot plus
  text is enough. All row actions go in the kebab.
- **Severity follows consequence.** Uninsured exposure is a warning, not an error —
  the money is there. Reserve error for loss or irreversibility.
- **Name the state by what it does.** "2 non conteggiati" over "2 nascosti".

## 6. Canvas mechanics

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

## What to say when handing it over

Lead with what changed and why, in their language (match the copy language of the
prototype). Then: **name the pieces you are not convinced by**. A prototype handed
over with "the chart is the part I'd cut if testing doesn't back it" gets a better
conversation than one presented as finished.

Keep a running list of genuinely open questions across rounds and restate the ones
still open. They do not get answered just because a new round started.
