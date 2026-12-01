---
name: leo-ux-principles
description: Use when building or reviewing user-facing forms, entity add/edit/remove flows, empty states, destructive actions, info callouts, validation and submit buttons, or scroll-spy table-of-contents navigation. The user's interaction standards that decide WHICH pattern to use.
---

# UX principles

## Entity lists (accounts, policies, properties, ...)
- **One symmetric sheet per entity handles add AND edit**: same component, form, schema, validation. Never an inline-add form plus a separate edit sheet; parity drifts by construction.
- **`data?: Entity` discriminates the mode**: `undefined` = add (defaults), set = edit (prefilled). Remount per target with `key={editId ?? "add"}`.
- **Add mode offers "save and add another"**: save, reset to fresh defaults, focus the first field.
- **Fields immutable after creation render as read-only display in edit mode**, never as disabled inputs.
- **Sheet state is one union owned by the section**: `{ mode: "add" } | { mode: "edit"; id } | null`. It never lives inside the list primitive.
- **A multi-step sheet (picker step, then form) gets a back button on every viewport**, since mobile needs a back door somewhere.
- **Submit wiring follows persistence.** A sheet with its own command uses a native `<form id>` and `form={id}` on submit buttons. A sheet inside a parent form's portal uses `type="button"` + programmatic `handleSubmit`, because a native submit bubbles to the parent form through the portal. Field-array edits commit through controller-bound rows + `setValue`, not `fields.update()` (keeps stable ids for exit animations).

## Empty states
- **Optional lists use a declared-empty checkbox** ("I have none"), not bare checkboxes or ad-hoc yes/no radios. Exception: a real domain question.
- **Required lists gate Continue and say why** (inline alert or footer reason), never a silently disabled button.

## Destructive actions
- **Remove actions always use the destructive tone.**
- **Deleting a user-entered financial item needs a recovery path**: a confirm dialog under submit-on-Continue persistence; an undo toast only where row-level persistence makes restore a single command.
- **A confirm may be skipped only for local drafts** not yet written to persisted state; write the exception down.

## Educational callouts
- **A field- or question-specific info callout sits below the field it explains**, anchored to that concept. Never above it, never a top-of-section intro. A genuine whole-section intro may sit at the top.

## Forms and validation
- **Required fields render before optional ones** within a block.
- **Pass `required` to every semantically-required field** so the marker renders; conditionally-required fields mark it only in the states where it applies.
- **A field description fits on one line** (about 70 characters at desktop overlay width). Longer guidance goes in a callout or gets cut.
- **Every editable field carries a description** so vertical rhythm stays even; write the line rather than patching spacing.
- **Text tied to a field is that field's `description`**, never loose text under it. A genuinely separate element gets its own visible gap.
- **A live-computed value sits beside its source as a read-only labelled field** in a two-column row (down payment amount and %). Never fold a number into a description line.
- **Stacked footer buttons go by emphasis, lowest on top**: tertiary (link-styled, including destructive "Delete") then secondary then primary at the bottom. All full-width, stacked, no wrapper row.
- **Read-only context from an earlier step sits at the top of the form**, then a separator, then editable fields. No description; it only restates the choice.
- **Errors surface on submit attempt.** Opening hidden or collapsed error blocks also scrolls to and focuses the first invalid field.
- **Submit buttons are never gated on validity.** No `disabled={!isValid}` or alias. The button stays clickable so a click on an invalid form shows the errors; `handleSubmit` still blocks the submit. Keep non-validity gates (`isSubmitting`, `isDirty`, business predicates); edit saves gate on `!isDirty` only.
- **An `onClick` advance button validates first**: `if (await form.trigger()) onNext()`.
- **An array-level `.refine` with no field renderer needs a visible error alert** reading `errors.<field>?.message ?? errors.<field>?.root?.message`: array errors land on the array node, not a field. A clickable button that shows nothing is worse than a disabled one.
- **Never mark progress (ticks, hashes) before the server confirms without a rollback path.** Optimistic-update sequence and error toasts: see skill `leo-react-query-and-forms`.
- **Form inputs are the `XxxField` components** (`TextField`, `PasswordField`, `NumberField`, `MoneyField`), never a bare `Input` inside `FormField`: they own label, description, error and aria wiring; a gap in one is fixed in the component or logged, not worked around locally.

## Gated actions and screen composition
- **A CTA gated on data that may be absent fails safe, never to a plausible-wrong fallback.** Three states: feature off, known generic fallback; on with data, the specific destination; on with data absent, disabled and inert (no navigation, no tracking), plus a loud signal so the gap is observable. Never collapse the last two into `specific ?? fallback`.
- **A screen holds only the elements needed to take the action**; layout of design pages and the standing exceptions: `references/screen-composition.md`.
- **A feature's design is complete when its canvas has a `Screens` page (named in the `Copy language`): every screen and state as its own static artboard (lane layout: `leo-design-review` → `references/rules.md` rule 11).** Happy path first in order of occurrence, then edge cases by surface (refusals, errors, expired, blocked); nothing hidden behind Play or Tweaks; superseded pages move to an `Archive · …` page, never deleted.

## Scroll-spy navigation
- **Table-of-contents sidebars: see `references/scroll-spy.md`** (click lock, max-ratio active item, retained last-active).

## Design taste (defaults when the repo's design doc is silent)
- **Minimal in the interface, the copy and the scope:** the fewest elements and words that do the job; no explanatory notes (a field's one-line description is not a note).
- **Static look over motion.** Apply good motion defaults without designing them (`leo-design-motion`: springs or ease-out, drag to dismiss, reduced-motion fallback).
- **Thumb reach:** primary mobile controls sit at the bottom.
- **No layout shift:** detail opens in a drawer (phone) or side panel (desktop), never by expanding inline.

## Consistency test
- **Before shipping a new surface, diff its interactions against the reference surface.** The same user action (add, edit, remove, resolve-empty, continue) must look and behave the same everywhere; divergence needs a written exception.
