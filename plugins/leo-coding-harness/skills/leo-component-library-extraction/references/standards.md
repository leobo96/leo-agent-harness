# Standards and sources (reference)

Items marked [K] come from established knowledge of the primary source and were not re-fetched; re-verify numbers before quoting as normative. [V] = fetched.

## 1. Extraction and consolidation
- Rule of three: extract on the 3rd real use, not the 2nd; at 2 uses copy. Source: Fowler, Refactoring (Three Strikes) https://wiki.c2.com/?ThreeStrikesAndYouRefactor [K]
- AHA (Avoid Hasty Abstractions): "prefer duplication over the wrong abstraction"; optimize for change, wait until the use cases show the shape. https://kentcdodds.com/blog/aha-programming [K]
- Sandi Metz: if an abstraction needs a new parameter/flag/conditional for each caller, re-inline it into callers and re-extract. Checkable: a candidate with >2 boolean props that only change one caller's behaviour is a wrong abstraction. https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction [K]
- Interface inventory (Brad Frost): screenshot/list every UI instance by category (buttons, forms, headings, colors, type), count variants, then consolidate. Output: per-category count of distinct variants vs. target set. https://bradfrost.com/blog/post/interface-inventory/ [K]
- Atomic Design is a vocabulary (atoms/molecules/organisms/templates/pages), not a folder mandate; use it to decide level of extraction, not to force structure. https://atomicdesign.bradfrost.com/chapter-2/ [K]
- Component audit (Nathan Curtis): per component record name, variants, props, usages, owner, a11y status, divergence; decide keep / merge / deprecate / build. https://medium.com/eightshapes-llc/the-component-audit-... (search "EightShapes component audit") [K, URL unverified]
- Contribution models: centralized, federated, hybrid (Curtis, "Team Models for Scaling a Design System") https://medium.com/eightshapes-llc/team-models-for-scaling-a-design-system-2ab5d1d2a1e5 [K]. Graduation pattern: product-local -> shared-incubating (marked experimental/alpha) -> core, with criteria: >=2-3 consumers, a11y reviewed, tokens only (no hard-coded values), story + docs, tests, named owner. Examples: Polaris contribution guide https://polaris.shopify.com/contribute, Carbon https://carbondesignsystem.com/contributing/get-started/, Atlassian https://atlassian.design/get-started/contribution, Primer https://primer.style/contribute [K].
- Checklist before extracting: (a) 3+ call sites, (b) call sites differ only by data/slots, not by branching logic, (c) no domain/API/query imports inside the candidate (presentational only), (d) props count <= ~8 and 0 mode booleans that fork markup, (e) name is domain-free.
- Incremental migration (strangler): new component lives beside old; codemod call sites; old marked @deprecated; delete when usage=0 (verify with knip / react-scanner). One PR per codemod batch, codemod committed separately from manual fixes.
- Codemod tooling: jscodeshift https://github.com/facebook/jscodeshift ; ast-grep https://ast-grep.github.io/ (YAML rules, fast, `sg scan`/`--rewrite`) [K]. Rule: dry-run, review diff, run typecheck + tests, then apply.

## 2. Component API
- Prefer composition (compound components + slots/children) over prop explosion; props that configure content structure (`leftIcon`, `headerRight`, `renderX`) indicate a missing sub-component. https://react.dev/learn/passing-props-to-a-component , https://www.radix-ui.com/primitives/docs/guides/composition [K]
- Headless primitives for behavior/a11y: Radix https://www.radix-ui.com/primitives , React Aria https://react-aria.adobe.com/ , Base UI https://base-ui.com/ , Ark https://ark-ui.com/ . Rule: do not hand-roll dialog, popover, menu, select, combobox, tabs, tooltip, accordion focus/keyboard logic; wrap a primitive. [K]
- shadcn open-code model: components are copied into the repo and owned; customize the copy, update via diff. https://ui.shadcn.com/docs [K] (Some repos forbid editing vendored shadcn: wrap it; follow the repo's rule.)
- Variants: cva (class-variance-authority) https://cva.style/docs ; variant names semantic (`intent`, `size`), `defaultVariants` set, finite enums, no free-form className-only variants. Merge consumer className last with tailwind-merge. [K]
- `asChild`/Slot polymorphism (Radix Slot) instead of `as` prop; child must forward props and ref. https://www.radix-ui.com/primitives/docs/guides/composition [K]
- Controlled/uncontrolled: support `value`/`defaultValue` + `onValueChange` pair; never switch mode during lifetime (React warns). https://react.dev/learn/sharing-state-between-components#controlled-and-uncontrolled-components [K]
- Refs: React 19 allows `ref` as a plain prop on function components; `forwardRef` is no longer needed and will be deprecated. https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop [K] Rule: every leaf component that renders a DOM element accepts `ref` and spreads `...rest` (`React.ComponentProps<'button'>`).
- Rules: extend native element props; no `className` or `style` prop (placement belongs to the parent wrapper, per `SKILL.md`); no internal data fetching; no hard-coded copy (accept children/labels); expose `data-slot`/`data-state` attributes for styling hooks.

## 3. Tokens
- DTCG format: first stable version 2025.10 published 2025-10-28 (Final Community Group Report, not a W3C Recommendation). Announcement https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/ ; spec https://www.designtokens.org/tr/2025.10/ ; a later draft (dated 2026-09-08, preview, not to implement) at https://www.designtokens.org/tr/drafts/format/ [V]
- Format facts [V]: media type `application/design-tokens+json` (`application/json` also accepted); extensions `.tokens` / `.tokens.json`; `$value`, `$type`, `$description`; aliases `{group.token}` (curly) and JSON Pointer `$ref`; groups can `$extends`; circular refs are errors; structured colors use `colorSpace` + `components` (+ `alpha`, `hex`).
- Tiers: primitive (raw scale: `color.blue.500`) -> semantic (role: `color.text.primary`, `color.surface.raised`) -> component (optional: `button.bg.primary`). Rule: components reference semantic tokens only, never primitives or raw hex/px. Source: https://www.designsystems.com/ , https://m3.material.io/foundations/design-tokens/overview (reference/system/component tokens) [K]
- Style Dictionary v4+ (DTCG-aware) as transform pipeline https://styledictionary.com/ [K]
- Tailwind v4: tokens declared in CSS via `@theme { --color-*: ...; }` generating utilities and CSS variables; use `@theme inline` when a token references another variable. https://tailwindcss.com/docs/theme [K]
- Dark mode: swap semantic variable values under a selector/`prefers-color-scheme`, never duplicate component styles; primitives unchanged. Contrast re-checked in both modes.
- Checkable: grep for hex/rgb literals and arbitrary `[...px]` Tailwind values in components = 0 (allow list documented); every semantic token has a light and dark value.

## 4. Accessibility
- WAI-ARIA Authoring Practices patterns (dialog, tabs, menu, combobox, listbox, disclosure, tooltip) define roles/keyboard; copy them via primitives. https://www.w3.org/WAI/ARIA/apg/patterns/ [K]
- WCAG 2.2 (W3C Recommendation 5 Oct 2023) AA items for components: 1.4.3 text contrast 4.5:1 (3:1 large); 1.4.11 non-text contrast 3:1 (borders, focus ring, icons); 1.4.13 content on hover/focus dismissible/hoverable/persistent; 2.1.1 keyboard; 2.4.7 focus visible; 2.4.11 focus not obscured (min) (new in 2.2); 2.5.7 dragging alternatives (new); 2.5.8 target size min 24x24 CSS px (new); 3.3.7 redundant entry, 3.3.8 accessible authentication (new); 4.1.2 name/role/value; 4.1.3 status messages. https://www.w3.org/TR/WCAG22/ , https://www.w3.org/WAI/WCAG22/quickref/ [K]
- Component rules: visible focus ring on every interactive element; icon-only buttons have `aria-label`; Esc closes overlays and focus returns to trigger; focus trapped in modals; `prefers-reduced-motion` respected; state not conveyed by color alone.
- Automation: axe-core https://github.com/dequelabs/axe-core , Storybook a11y addon (`@storybook/addon-a11y`) https://storybook.js.org/docs/writing-tests/accessibility-testing , vitest-axe/jest-axe. Rule: a11y check runs on every story in CI; zero violations, exceptions documented. Automated tools catch only ~30-40% of issues (Deque figure [K]); keep manual keyboard + screen-reader pass for new components.

## 5. Documentation and testing
- Storybook CSF3 (object stories, `meta`, `args`), `tags: ['autodocs']` for generated docs/props table from TS types. https://storybook.js.org/docs/api/csf , https://storybook.js.org/docs/writing-docs/autodocs [K]
- Interaction tests via `play` functions + `@storybook/test`/Vitest addon: https://storybook.js.org/docs/writing-tests/interaction-testing [K]
- Visual regression: Chromatic (or Playwright screenshots) on every story, light + dark. https://www.chromatic.com/docs/ [K]
- Per-component doc checklist: when to use / when not to use; anatomy; props table; variants/states story (default, hover, focus, disabled, loading, error, empty); a11y notes (keyboard map); do/don't examples; related components. (Pattern from Polaris/Carbon/Primer docs pages above.)
- Test pyramid for libraries: unit for logic/hooks; stories + play for interaction; one a11y scan per story; visual snapshot per state; Playwright e2e only for journeys. Test result (rendered output), not implementation calls.

## 6. Packaging, release, governance
- Monorepo: pnpm workspaces + Turborepo; library in `packages/<ui>`, consumed via `workspace:*`; shared catalog for versions. https://pnpm.io/workspaces , https://turborepo.com/docs [K]
- Tree-shaking: ESM output, `"sideEffects": false` (list CSS files explicitly), `exports` map with per-component subpath entrypoints, `types` condition first, no barrel that pulls everything with side effects. https://webpack.js.org/guides/tree-shaking/ , https://nodejs.org/api/packages.html#exports [K]
- Bundle budgets: size-limit with a limit per entrypoint run in CI https://github.com/ai/size-limit ; fail PR on regression; also check `publint` + `arethetypeswrong` on the package. [K]
- Changesets: every PR touching the package adds a changeset; semver: removal/rename of prop or export = major, new component/prop = minor, fix = patch. https://github.com/changesets/changesets [K]
- Deprecation policy: mark `@deprecated` JSDoc with replacement; keep >= 1 minor release (or documented period) with dev-time console warning; codemod shipped with the major; removal only at usage=0 or major bump.
- Dependencies: react/react-dom as `peerDependencies`; primitives (Radix etc.) as `dependencies`; no app-specific imports (API clients, routers) in the library; knip + sherif to catch unused exports/deps. https://knip.dev/ [K]
- Governance: named owner per component, contribution/graduation criteria (section 1), changelog, a11y sign-off before stable.

## 7. Optimization metrics
- Adoption/coverage: % of UI element instances using library components vs. raw HTML/local duplicates; track per app and trend. Tools: react-scanner https://github.com/moroshko/react-scanner (count component + prop usage, export JSON), Omlet https://omlet.dev/ , Figma/Storybook coverage. [K]
- Duplicate detection: jscpd https://github.com/kucherenko/jscpd (threshold e.g. min 50 tokens / 5 lines; track duplicated % ), plus grep for repeated className clusters and same-name local components. [K]
- Token coverage: count of hard-coded colors/spacings outside tokens (target 0, trend down).
- Bundle/perf: size-limit per entrypoint, Lighthouse/Core Web Vitals on a reference page, no unused exports (knip).
- RSC: components using hooks/events/browser APIs need `"use client"`; keep the directive at leaf components, keep pure presentational components server-compatible, avoid `"use client"` in barrel files that wrap everything. https://react.dev/reference/rsc/use-client [K]
- Health dashboard KPIs: adoption %, deprecated-usage count, duplicate %, a11y violations (0), story coverage per component (100%), mean time to ship a contribution.

## Community skills merged

impeccable extract (53K installs), shadcn-ui/ui shadcn (433K), vercel composition-patterns (477K), wshobson tailwind-design-system (76K), nextlevelbuilder design-system (61K), figma-generate-library, anthropics design-system, educlopez ui-craft extract, emil-component-design. Skipped: arvindrk extract-design-system (extracts from public websites; only its safety boundaries apply), lgili component-spec-extractor (unrelated).
