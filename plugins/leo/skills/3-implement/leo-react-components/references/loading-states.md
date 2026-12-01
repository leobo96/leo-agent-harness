# Loading states

- A loading state is the component rendering its own markup with loading leaves (the same wrappers and spacing, text and image placeholders inside them), never a separate copied layout (`*-skeleton.tsx`) that drifts.
- Every surface that fetches has a story named exactly `Loading` next to the loaded one (`Storybook` rules in `leo-storybook-and-i18n`). Keep it level with the loaded layout by hand: boxes match within 1 px at the phone and desktop widths. Opt out only with an explicit flag and a reason.
- A component-level `Loading` story only where no surface shows that state; design-system components always keep theirs, since there the component is the surface.
- A layout change updates the `Loading` story in the same PR. A repo check that fails CI when a fetching surface has no `Loading` story reads its allowlist, which only shrinks (the repo's `Loading story check` key names the command).
