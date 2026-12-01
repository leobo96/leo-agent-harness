# Design tokens, layout and motion

## Tokens
- **Colors come from the project's token set only**, never raw palette values or default-Tailwind hexes. Text hierarchy through tokens (default, secondary, muted, subtle); the disabled step is never for readable text.
- **Spacing uses the semantic scale** (`gap-xl`, `p-3xl`), never raw numeric utilities (`gap-4`, `p-6`).
- **Sizing uses named tokens** (`max-w-560p`), never arbitrary values (`max-w-[560px]`).
- **Text goes through the typography component with a `preset`**, never ad-hoc `size`/`weight` props. `colorScheme` only for semantic overrides (feedback colors, on-accent text on solid fills). Title scale: page `title-1` 24, section `title-2` 20, card and list heading `title-3` 16 (there is no `heading` preset); `numeric-*` figures are 600.
- **Interactive selectors with state use the shared toggle-group or radio-group**, not custom buttons.
- **Dates**: `date-fns` `format()`, never `toLocaleDateString()`.
- **Fields match buttons' corner radius.** Input, textarea and field-shaped triggers share the button radius; library primitives default to a larger one, so a new wrapper must override it.

## Layout
- **New pages declare their layout wrapper** (e.g. a `getLayout` that supplies the sidebar shell).
- **Stacked UI blocks always get a gap** (a list then an alert, a card then a card, a form then a note): wrap siblings in a flex/grid container with a spacing token (`gap-xl`, `gap-3xl`), never rely on adjacency or a block's own margin.

## Motion
- **Time motion with tokens, never a literal**: `duration-(--duration-*)` / `ease-*` tokens in CSS, shared duration and easing constants in JS animation. Duration limits are owned by `leo-design-motion`.
- **Animate `transform` and `opacity` only.**
- **Reduced motion**: CSS is covered by one global guard; JS animation components gate on a reduced-motion hook.
- **Page loading belongs to the router**, not page components. Data a loader awaits gets no in-page skeleton or entrance. A section fed by a read the loader deliberately doesn't await reserves its final size and fades in (~150ms).
- **Stagger only rare moments** (welcome, onboarding, empty to filled), never a daily page.

## Tailwind token traps
These type-check and silently no-op.
- **An undefined color utility emits no rule.** With a theme reset (`--color-*: initial`), `text-brand-950` for a token that doesn't exist is inert: the element keeps its inherited color and no type-check or lint catches it. Verify the token exists in the theme file before using a step.
- **A theme namespace reset reroutes utilities.** With `--container-*: initial`, `max-w-2xl` falls through to the `--spacing-*` namespace and resolves to a tiny spacing value; `text-2xl` emits no rule at all under `--text-*: initial`. Use the project's explicit named size tokens, and confirm the emitted CSS in devtools.
- **Don't use the default Tailwind gray hexes** when the project defines its own neutral palette; check the palette file.
- **Visual values come only from the shipped design doc.** A decision marked "decided, rolling out" is off-limits until it ships.
- **A documented accessibility trade-off is a decision, not a bug.** E.g. feedback surfaces using `-600` text on a `-100` tint knowingly sit below WCAG AA; don't "fix" it without a design decision.
- **Check that an unfamiliar or custom utility emits CSS.** Tailwind silently ignores unknown classes.
- **With `cn()`/tailwind-merge, overriding a responsive class needs the same breakpoint** (`sm:max-w-lg` → `sm:max-w-none`).

## Preset migrations
- **Never blanket-migrate call sites onto a color override** (e.g. Typography `colorScheme="current"`, a semantic accent). It is right only where the parent owns the color and the site already inherited it on purpose. Mechanical replacement is fine only where the result is provably identical; every long-tail site is opened and checked visually (story or live page), then gets the nearest preset, a new preset (3+ sites share the intent), an accent the design genuinely needs, or raw axes with a comment.
- **Consolidating presets adopts the target preset's look.** Group by (old preset, new preset), apply fully, review before/after pairs. Never add an override to keep the old pixels; add one only where the owner rejects a group's result. A request that says "expect visual changes" makes a pixel-preserving plan a misread.
