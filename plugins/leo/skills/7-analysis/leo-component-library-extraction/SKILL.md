---
name: leo-component-library-extraction
description: Use when extracting reusable components or design tokens from an existing app codebase, consolidating duplicated UI, auditing component duplication, or setting up, restructuring or optimizing a component library or design system (tokens, variants, a11y, Storybook, packaging, adoption).
---

# Component Library: Extract and Set Up

Merges impeccable `extract`, emil-component-design, shadcn, Vercel composition patterns, Figma library, Anthropic design-system skills and industry standards (Metz/AHA, Atomic Design, DTCG tokens, WAI-ARIA APG, WCAG 2.2, Changesets). Detail and sources: [references/standards.md](references/standards.md).

**Core rule:** extract on the 3rd same-intent use (promoting a component to the shared library is a separate step, once a second unrelated domain needs it: `leo-react-components`); a wrong abstraction costs more than duplication. Extend the repo's existing library and conventions; never impose a new system.

## Mode

- Library exists (shared UI dir, tokens, Storybook) -> **Extract** (A).
- No library -> **ask via AskUserQuestion** for location and structure before creating anything, then **Setup** (B).
- Library exists but is unhealthy -> **Audit** (C), then A for the top gaps.

Stop and ask when: no library exists; extraction would touch a package the user has not scoped; a candidate belongs to another owner's area.

## A. Extract workflow

1. **Scope.** Target dir/feature, acceptance checks, out-of-scope list. No silent growth.
2. **Discover** (read before writing): shared UI dirs, naming and export style, variant tool (cva/tv), token names, icon lib, React and Tailwind versions, headless primitives in use, Storybook. Inventory existing components first; use or extend one before building.
3. **Scan** the target for: markup/class strings repeated 3+ times; hard-coded colors, px, shadows, z-index; several implementations of one concept; repeated compositions (form row, toolbar, empty state); repeated type styles and easing/duration. Output a table: `candidate | occurrences | files`.
4. **Filter.** Drop: 1-2 uses, one-offs, look-alikes with different intent, anything importing domain/API/query code. Exception: 2 uses is allowed only for an a11y-sensitive or behavior-bearing control, stated as a judgment call. For each survivor write one line: why the existing component is not enough. Reject if it needs >2 mode booleans or a flag per caller (Metz).
5. **Plan.** Components, tokens, variants, names matching neighbours, migration path, order tokens -> primitives -> composites. Split at >~10 props or independent sections; merge if always used together. Cap Size x Style x State at 30 variants.
6. **Design the API** (see table below), then **build** with a11y, semantic tokens only, one story per variant/state, strict types.
7. **Migrate every call-site** and delete the old implementations. No half-migrations. Large mechanical batches: codemod (ast-grep/jscodeshift), dry-run, review diff, commit separately from manual fixes.
8. **Verify with evidence:** typecheck, lint, tests, stories render, grep proves hard-coded values are gone, dead-code check (knip) shows old components unused.
9. **Report:** `File | Before | After` table, "Extracted N components, M tokens, call-sites updated X", and rejected candidates with the reason.

## API rules

| Decision | Rule |
|---|---|
| Structure | Children/compound parts, not config objects or `renderX` props. Render prop only for data-driven lists. |
| Compound + context | Only when parts share implicit state or slots vary. Skip for 1-3 props or fixed structure. |
| Variants | Single string-union prop (`variant`, `size`) via cva with defaultVariants. Never boolean modes: make explicit variant components. |
| Customization order | variants -> size -> state props (`selected`, `active`, `isPending`) -> `asChild`. **A library component takes no `className`.** Placement (`self-start`, `shrink-0`, `justify-self-*`, `-ml-*`, grid column) goes on a wrapper element at the call-site; width and touch area use props (`fullWidth`, `touchTarget`); a repeated look becomes a variant. A bespoke look with no generic name still becomes a named variant, never a class string. |
| Props | Platform names, spread `...rest`, `type="button"`, no data fetching, no hard-coded copy. Pick the HTML attributes the component supports; do not accept `className` or `style`. |
| State | `value`/`defaultValue` + `onValueChange`; never switch controlled mode mid-life. |
| Refs | Check React version: 19 -> `ref` as a prop, no `forwardRef`, `use()` for context. <19 -> `forwardRef`. |
| Behavior | Wrap a headless primitive (Radix, React Aria, Base UI) for dialog, popover, menu, select, combobox, tabs, tooltip. Never hand-roll focus/keyboard logic. |
| Vendored shadcn | Wrap, never edit, if the repo says so. |
| Names | Primitives generic (`Card`, `Button`); feature-level extractions domain-named and kept in the app/module. |

## B. Setup checklist (new or restructured library)

- Layers: primitives (generic) / shared composites / feature components; public `index.ts` per component dir.
- **Tokens:** semantic layer mandatory (background/foreground pairs, status, border, ring); primitive scale only if a palette exists; component tokens only when a component has 3+ themeable parts. Light and dark both intentional. Radius, shadow, spacing (4/8px base), type ramp, motion (150/250ms). Map via Tailwind v4 `@theme` or the repo's system. Extend existing tokens, never a parallel set. Interchange format: W3C DTCG 2025.10 + Style Dictionary when tokens cross platforms.
- **Components:** states default/hover/active/focus/disabled/loading/error; semantic colors only; `cn()` merge; icons via slot or data attribute.
- **A11y per component:** role, keyboard map, visible focus ring, Esc closes overlays and returns focus, icon buttons labelled, Title on Dialog/Sheet/Drawer, targets >=24px (WCAG 2.5.8; 44px on touch), reduced motion, state not by color alone. axe on every story.
- **Docs:** Storybook story per variant/state (stories are the docs); full usage/do-don't page only for new primitives.
- **Packaging:** ESM, `sideEffects` listed, `exports` map with per-component entrypoints, react as peer dep, no app imports in the library, size-limit budget, Changesets (rename/removal = major, new = minor, fix = patch), `@deprecated` with replacement until usage is 0.
- **Governance:** named owner, graduation path product-local -> incubating -> core (>=2-3 consumers, a11y reviewed, tokens only, story, tests, owner).

## C. Audit (health check)

Measure, then list the top 3 actions. Prefer react-scanner/jscpd/knip when installed (`ls node_modules/.bin`); otherwise use the ripgrep fallbacks. Exclude stories and tests from every count, and report test-file hits separately.
- Adoption %: raw `<button|input|select|textarea|table|dialog` in the consuming app vs library imports (`rg -o "<${t}([ >/]|$)"`; the pattern `<${t}[ >]` misses self-closing and multi-line tags and undercounted button 3 vs 24, svg 3 vs 18). Raw elements inside the library's own primitives are expected.
- Duplicate %: same-name local components (`comm -12` of basenames), and className clusters: `rg -o 'className="flex[^"]{0,90}"'`, count occurrences and distinct files, keep >=3.
- Token coverage: hex/rgb/hsl/oklch literals and arbitrary `[Npx|Nrem]` values outside tokens (target 0; list the top repeated values).
- Story coverage: components with no sibling `*.stories.tsx` (target 100%), grouped by directory. A11y: is `addon-a11y` configured and run on every story. Boolean mode props (`is|has|show|hide|with…: boolean`; state flags like `isLoading` are fine, flag modes that fork markup). `forwardRef` count vs React version. Files >500 lines.
- Unused exports and deprecated usage: knip. In this repo knip needs the app env vars and aborts without them; mark as unmeasured rather than forcing it.
- Per component: variants, owner, a11y status, divergence -> keep / merge / deprecate / build.

zsh traps when scripting counts: `"<$t[ >]"` is parsed as a subscript, write `"<${t}[ >]"`; pass globs as an array (`G=(-g '*.tsx' -g '!*.stories.tsx')` then `"${G[@]}"`), never a string variable; use `rg -o --no-filename`, not `-oh`.

## Common mistakes

| Mistake | Fix |
|---|---|
| Extracting at 1-2 uses "for later" | Wait for the 3rd. |
| Merging look-alikes with different intent | Keep separate. |
| Token for every value | Only values with semantic meaning. |
| Audit of the whole system for a narrow request | Audit the target area only. |
| New library or token set beside the existing one | Extend the existing. |
| Old implementations left after migration | Delete them; prove with knip. |
| Extracting the highest-count cluster first | Count is not intent: `flex flex-col gap-md` is a utility, a 13x identical overlay body is a component. |
| Building a wrapper when one exists | Search the app's shared dirs for the wrapper before proposing a new one (e.g. `FormOverlay` already existed). |
| Claiming done without the grep/typecheck evidence | Step 8 is required. |

## References
- `references/standards.md`: sources and industry standards behind these rules.
- `references/advanced.md`: reading class clusters, evaluating composition, abstraction is not promotion, audit traps (measurement errors), verifying a migration visually. Read it before an extraction scan or an audit.
