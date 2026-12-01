# Components

## Surface and markup
- **Encapsulate URLs and translations inside page-level components**; don't pass them as props. Primitives and shared presentationals take neither: their consumer owns copy and links (`SKILL.md`).
- **Multi-step overlays hoist ONE shell at the wizard-container level.** The container owns `step` and passes per-step `title`/`stepper`/`onBack`/`footer` into the single shell; step components render body content only. A shell per step hard-unmounts and remounts the whole overlay tree on every step with no animation covering it. Existing ones predate this: don't refactor them unasked.
- **String enum values use `snake_case`** (`only_owner`), so lookup sites read `map[value]` without quoting.
- **A clickable thing with no `href` is a `<button>`** (styled as a link if needed); navigation is a real `<a href>` or router `<Link>`, never `onClick={() => navigate(...)}`.
- **No defensive ceremony** (dedupe refs, remount detection, "in case it fires twice" guards): check the scenario can happen before adding one.
- **A failure is always visible:** a broken section shows its error state and the rest of the page still renders. An informational note sits below the thing it explains.

## Props and responsibilities
- **Specialized components take no discriminator props.** A grid that only renders for one set inlines the literal instead of taking `set`.
- **Extract-a-component details** (core rule in `SKILL.md`): a reused wrapper that only curries props over a generic field is inlined per call site. Keep the container half of a Container/Presentational pair: it is the test seam.
- **Never extract a shared `*FormBody` across a sheet/modal and an inline-add surface.** Each owns its field-set JSX even when near-identical; a shared body forces a file hop. Only the schema, type and resolver are shared, co-located in the section's form hook.
- **Shared formatting utils** (date, currency, percent) live in the shared utils module, not inline.

## Shared primitives
- **Search the shared library before building any list/card/layout primitive**, and prefer its table, list, dropdown and field components over raw `<table>`, `<input>`, `<select>` or hand-rolled label chains.
- **Shared components expose variants, not `className`.** If no variant fits, add one. Put layout-only classes (margin, alignment, max-width) on a wrapper element.
- **A standalone divider between two blocks is a divider component; a line that is an edge of an existing element is a raw `border-*`.**
  - Test: a line added as a new sibling between two things is a divider; the bottom/top edge of a thing already in the JSX (each row, the header, the card) is a border on that thing.
  - Repeating list-row dividers use the list primitive's own separation, never a divider interleaved between rows (`<><Sep/><li/></>`) and not a hand-rolled `border-b` per `<li>`.
  - Never hand-roll a standalone line as a bordered spacer `<div className="border-t pt-4">`.
- **Collections are rendered compound: `<List>{data.map(d => <List.Item/>)}</List>`**, not an `items={[]}` prop and not hand-listed children. The consumer owns iteration, the component owns one item's render. Applies recursively and to collections of one: JSX shape mirrors data shape.
- **Keep app interaction (modal/selection state) out of the list primitive.** It emits actions (`actions: [{ label, onClick }]`); the section owns `editingId` and which sheet opens.
- **A footer is chrome of its container, never a standalone component.** Either a compound slot of a reusable container (`Layout.Footer`, `Sheet.Footer`) or inline `<footer>` markup at the one call site. A floating `*Footer` file is too thin to be a primitive and forces a file hop.
- **Two renderings of one concept: `variant` only for pure density.** Same children with different spacing/size is one component plus `variant`. Different children or composition is two named components. Smell: a `variant` that ignores half its props in one mode.
- **Promote to the shared library when it earns generic status**, not before, not never. Build with a clean API locally first (`<module>/_common/components/<name>/`); move it once a second unrelated domain needs it. No speculative generics in the shared package, no section-local alias of something that became generic.
- **An editable table cell hosts its own tiny form**, watches its single field and debounces the persist call.
- **Debounce with a library hook** (`useDebounceCallback`), never `setTimeout` + `useRef` chains.
- **Per-row inline selection** uses the shared dropdown/menu with a button trigger, never a raw `<select>` in a table cell.

## Displaying numbers and money
- **Render numbers with the shared number component** (value, currency, percent, decimals, loading) before reaching for `toLocaleString` or hand-built formatting. Bare formatter functions are for plain strings outside JSX (labels, aria values, concatenation).
- **Money flows raw from the backend; the frontend approximates at the display boundary.** Never pre-round money in a read model to "help" the UI. An approximation marker (`~`) is added by the display layer, only when rounding actually changed the value. Cost figures stay exact: a cost is not an approximate aggregate.
- **A money amount and its currency is one shared money field**, never a number field plus a currency field.
- **Reuse shared constants and types** from the shared constants package before defining new ones; never duplicate a list across packages with a "keep in sync" comment.
- **Icons come from the shared icon registry only**, never ad-hoc SVG imports.

## Clickable cards and shared-library audits
- **A whole-card or row link needs a tabbable child.** A shared `Link` that hardcodes `tabIndex={-1}` for non-string children yields a mouse-only link, and a `tabIndex` prop is usually not in its type. Keep a real tabbable child inside the wrap (the text-link style of the shared Button) and pass `fullWidth` so the anchor spans the row.
- **Usage audits of a shared component package count internal composition too**, not only external consumers. A component with few external render sites can be load-bearing inside the package. Report counts as external | internal; a delete candidate needs both near zero.
- **Wrap the router's `Link` once.** One app-level link component (variants for inline, card, nav, brand, unstyled) owns the styling; call sites never pass `className` to the router's `Link` and never import it directly.
