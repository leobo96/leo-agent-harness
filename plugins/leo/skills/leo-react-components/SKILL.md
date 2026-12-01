---
name: leo-react-components
description: Use when writing or reviewing React 19 + TypeScript + Tailwind UI code: components, pages, containers/presentational splits, forms, contexts, module layout, design tokens, layout or motion. The user's component, page-architecture and styling conventions.
---

# React component conventions

Assumes TypeScript, React 19 (compiler on), Tailwind, react-hook-form + zod. Detail lives in `references/`; read the matching file before touching that area.

## Core rules
- **No redundant information.** Cut any number, label, icon or caption that restates what a neighbour already shows. When in doubt, remove it and see whether anything is lost.
- **Reuse the shared component library before writing a one-off** list, card, table, divider or field.
- **A reusable primitive carries zero domain knowledge.** Named for what it is (`CardList`), never where it is used: a domain prefix means domain leaked in. Props are pure UI. The consumer maps domain rows to items and owns copy, data and interaction.
- **Domain decisions never live in JSX.** A derivation (status to marker, eligibility gate, cross-field check) lives in a hook or arrives from the query as a decided attribute. The component renders what it is handed.
- **Extract a component only for Storybook-worthy states or a loosely-coupled reusable pattern.** Otherwise inline it.
- **Inline single-consumer indirection** (hook, helper, wrapper) unless it names a real concept or a second surface reuses it.
- **Dumb components receive data as props, not hooks.** Pass `query.data.results`, never the whole query object.
- **Semantic HTML**: `<ul>/<li>`, `<header>`, `<footer>`, never `<div>` for them. Navigation is a link wrapping the control, not `onClick={() => navigate(url)}`. A "link" with only `onClick` is a button.
- **Container + Presentational in one file**, container first (for a routed page the page is the container, `references/page-architecture.md`). Presentational is `<Name>`, container `<Name>Container`. Stories target the presentational. Props typing: see `references/page-architecture.md`.
- **The routing layer owns routing, query params and auth.** A module never imports a router hook; it takes the resolved value or an `onBack` callback as a prop.
- **One source of truth for derived state.** A prop that seeds state goes in the `useState` initializer or `useForm({ defaultValues })`, never a `useEffect` that copies prop to state (async exception: `references/forms-and-validation.md`).
- **Modal/sheet components take the `Overlay` suffix** in file and folder name too (`AddAccountOverlay`), never `Page`, `Modal` or `Sheet`.
- **Trust the framework.** No click-dedupe refs, remount-detection effects or "in case it fires twice" guards.
- **No `useCallback`/`useMemo`** without a stated reason. The compiler memoizes.
- **Never `form.watch()` / `form.formState.*`** (stale under the compiler). Use `useWatch`, `useFormState`, `form.getValues()`.
- **Style and motion use the project's tokens**, never raw palette/spacing/arbitrary values or literal durations (see `references/design-tokens-and-layout.md`).
- **Max ~500 lines per component.** Each commented section block is an extraction candidate.
- **A part split into its own file only for readability is a compound sub-component, not a standalone one:** file `gift-share.slot.tsx`, attached as `GiftShare.Slot = GiftShareSlot` (like `Card.Header`), imported only through its parent, with no story or export of its own.

## References
- `references/components.md`: shared primitives, lists/tables/dividers, footers, overlays, formatting, money display.
- `references/page-architecture.md`: routing split, containers, gates and redirects, module/folder layout, contexts, nav lists, domain-logic file split.
- `references/forms-and-validation.md`: RHF + form-schema setup, hydrate/submit mapping, validation placement.
- `references/design-tokens-and-layout.md`: color/spacing/sizing/typography tokens, dates, layout, motion, Tailwind token traps.
- `references/react19-and-traps.md`: react-hook-form render-lag trap, debugging UI/layout bugs.
- Sibling skills: `leo-zod-schemas` (schema shapes), `leo-react-query-and-forms` (queries, mutations, optimistic updates, toasts), `leo-storybook-and-i18n` (stories, copy), `leo-ux-principles` (interaction patterns).
- `references/loading-states.md`: one loading state per surface (own markup with loading leaves), the `Loading` story, keeping it level with the loaded layout.
