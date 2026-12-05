---
name: leo-storybook-and-i18n
description: Use when writing or reviewing Storybook stories, user-facing copy, translation or glossary files, or wrappers around vendored shadcn primitives. The user's story, copy and primitive-wrapper conventions.
---

# Storybook, copy / i18n, shadcn primitives

## Copy / i18n
- **No hardcoded user-facing strings.** Every literal that lands in JSX goes through the translation function; never inline copy in components, use the project's message/glossary files.
- **Module copy lives in one typed glossary const per module**, consumed as `t(moduleGlossary.cta.continue)`.
- **Don't store labels inside nav/data constants.** Keep `{ id, step, href }`; the UI reads labels from the glossary keyed by id. Copy and data have different change cycles.
- **Dynamic strings are functions in the glossary** (`inStock(15)`, `minChars(8)`), never string concatenation in JSX.
- **Test copy assertions are taken from the glossary file, never retyped.**
- **Reuse before you write.** Before adding a key, search the shared sections (`actions`, `labels`, `global`, `constants`) and the other modules' glossaries for the same text; on an exact match call that key, never a new one. When the same label, constant name or copy already exists on another page or module (or you are about to write it a second time), move it to the shared section in the same change and repoint every caller; run the glossary tests and the type check (with the incremental cache cleared) after the move. Tone-sensitive sentences (empty states, tooltips, legal) stay local; shared means labels, action verbs, field names and type-to-label maps.

## Glossary scoping
Three tiers. Pick the closest match; never split one domain's copy across tiers.
- **Cross-cutting type-to-label maps go in a shared constants glossary.** Test: where the TYPE lives, not who renders it. A map keyed by a shared-constants union belongs there even with one reader today; the second arrives and duplicates it. Use `satisfies Record<TheType, string>` so a new member fails the build instead of rendering blank.
- **Module-scoped copy** (CTAs, table headers, section and field labels for ONE module, sub-features included) lives in the module-root glossary. **No per-section glossary files**; push entries up under a section key.
- **Static maps reused by 2+ components in a scope** go to a sibling `<scope>.constants.ts`. Don't extract a tiny map that only re-keys something already reachable from a glossary or an `as const` list; inline it.
- **Don't wrap an existing shared key in a new local glossary.** Generic verbs (back, cancel, close, save) already have a shared key; call it directly.

## Storybook
- **Every page/container gets `.stories.tsx`.** No API calls: mock data only, and mock data uses valid enum members.
- **Typesafe `defaultProps` object**; each story spreads it and overrides.
- **Check the Storybook preview config before adding a local Provider wrapper.** The global decorator already supplies the shared providers; don't redeclare.
- **No new component tests over stories** (rules and the one exception: `leo-testing`). Stories hold args/render only.
- **A `play` function only drives a story into a UI state** (open an overlay, advance a step) and never asserts. Tag overlay-opening stories (e.g. `overlay-state`) so they can be listed.
- **Test behaviors, not renders**: validation gates, conditional visibility; assert the visible result, not geometry or callback spies. One layer per behavior. A routed page's behavior goes in e2e; an existing component test keeps only validation gates and component-only states.
- **No `title:` in story meta.** Let Storybook auto-title from the file path so the sidebar mirrors the folder tree; a story sits next to the component it renders.
- **One story per state, at the highest level that shows it.** When a parent's stories already render a child's states (a share section rendering every slot state), the child gets no story; give a child one only for states its parent cannot reach.

## Review handoff
- **Showing UI, story links, before/after pairs, bulk screenshots:** `references/review-workflow.md`.

## shadcn primitives
- **Never modify the vendored primitive.** Neutralize conflicting classes in your own wrapper.
- **tw-merge overrides need the same breakpoint** (`leo-react-components` → `references/design-tokens-and-layout.md`).
