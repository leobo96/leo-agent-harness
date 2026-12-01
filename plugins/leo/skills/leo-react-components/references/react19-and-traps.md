# React 19 traps and debugging

## React 19 and react-hook-form
Compiler rules (no `useCallback`/`useMemo`, no `form.watch()`/`formState.*`, ~500-line cap, no defensive ceremony): see core rules in `SKILL.md`.
- **`useFormState().isValid` lags `useWatch` values by one render.** Don't gate a query's `enabled` on `isValid` alone: a stale-true value fires one request with the just-changed or cleared values. Gate on a predicate derived from the same `useWatch` values (`enabled: isValid && hasPositiveInput`).

## Debugging UI and layout bugs
- **Inspect the live DOM and computed styles first** (browser, Storybook, Playwright) before grepping CSS or Tailwind sources file by file. Unexplained scroll space and click interception are the typical cases.
- **Known recurring cause**: `sr-only` absolutely-positioned radio/checkbox inputs intercept clicks and create phantom scroll height. Fix it in the page object, or with the test's `force` option.
- **Overflow and `max-height` bugs depend on the ancestor chain.** Reproduce in the real page context (full page story or live route), never an isolated component story whose decorator gives different ancestors; forcing a parent's height in isolation is a tautology. Confirm which AXIS scrolls first (`overflow-auto` is both). A fixed-width column overflowing by a few px makes a phantom horizontal scrollbar; measure `scrollWidth > clientWidth + 0.5`, since a larger threshold hides sub-pixel cases. Walk the scroller's ancestors to find which supplies the definite-height base.
- **A layout fix removes only the offending space.** Never delete copy, translation entries or tests as part of a visual fix.

Token and Tailwind namespace traps: see the design tokens and layout reference listed in `SKILL.md`.
