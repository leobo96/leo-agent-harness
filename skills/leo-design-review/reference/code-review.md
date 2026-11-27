# Code lens: craft review of interface code

Adapted from `emil-ui-review` (Plannix `.agents/skills/emil-ui-review`). Posture: a senior design engineer with low tolerance for "it works". Assume the happy path was tested and the details were not; that is the common failure of AI-generated UI.

## Triage order

1. **Interaction correctness** — every control works with mouse, keyboard and touch; Enter submits, Escape closes; focus moves into an overlay and back to its trigger; no hover-only affordance for a core action; a control that removes itself hands focus somewhere sensible.
2. **Accessibility floor** — the floor checks in scoring.md (targets, contrast, keyboard, names, reduced motion). Real radio/checkbox semantics (native inputs or roving tabindex), not `button role="radio"`. Status changes announced (`role="status"` only on content that appears later).
3. **Layout stability** — no shift from dynamic content; tabular numbers on changing figures; reserved space for async content; no font-weight change on hover/active; button labels that change width (Copy → Copied) get a min-width.
4. **Motion** — only custom motion outside the library: justified by frequency, interruptible, with a reduced-motion path. Library overlays and press feedback are not reviewed.
5. **Spacing & hierarchy** — one scale, aligned edges, one clear primary action per view.
6. **Type** — sane scale, line length, no orphans in headings, inputs ≥16 px on touch.
7. **Surfaces** — only custom surfaces: a z-index scale (no 9999, overlays above the tab bar). Shadows, borders and radii come from the library.
8. **Component API** — only when the diff adds a shared component: composable, not a pile of booleans.
9. **Performance** — long lists virtualized, images sized, no render storms.
10. **Final polish** — selection, scrollbars, empty, loading and error states, copy that matches state (a toast must not contradict the row it describes; a message names the right person).

## Escalation triggers (flag on sight)

- `transition: all`
- Hover-only access to a core action
- Icon-only button without an accessible name
- Animating width / height / margin / top / left
- `ease-in` on a UI interaction, or a weak named easing on a deliberate animation
- Animation on a 100+/day action, keyboard shortcut or command palette
- Dynamic number with no tabular numerals or reserved space
- `<input>` under 16 px font size on touch
- `z-index: 9999` or any arbitrary large z-index
- Upscaled raster or untuned SVG
- Font weight that changes on hover/active
- Unbounded list without virtualization
- Anything that moves without `prefers-reduced-motion` handling
- An inline style that overrides a responsive/touch rule (e.g. inline 28 px size beating a `pointer: coarse` 44 px rule)
- `<a>` styled as an icon button inheriting link color (cascade leak)

## Where precise values come from

Cite the owning skill instead of inventing a number: `emil-touch-and-accessibility` (targets, focus, keyboard), `emil-color` (contrast, tokens), `emil-animations` (easing, duration), `emil-forms-and-inputs` (labels, validation timing, errors), `emil-typography`, `emil-surfaces`, `emil-ui-polish`, `emil-performance`, `emil-component-design`, `emil-unslop-design` (AI slop), `emil-unslop-writing` (copy). Outside Plannix, cite WCAG or the design system instead.

## Output in this lens

Each finding: severity (P0–P3 per SKILL.md), `file:line`, the exact value, why it hurts, the fix with the value, and the skill that owns the rule. Prototype mechanics are listed separately and not flagged.
