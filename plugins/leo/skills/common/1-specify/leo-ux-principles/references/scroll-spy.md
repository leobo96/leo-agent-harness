# Scroll-spy navigation (table-of-contents sidebars)

- **A click stays on the clicked item until the next MANUAL scroll.** Set the clicked section active and suppress the `IntersectionObserver` until the next real gesture (`wheel` / `touchmove` / `keydown`). Never release on `scrollend` or a `setTimeout`: it churns the highlight through every passed section and settles on the section below the one clicked. Gesture release is duration-agnostic and covers clicking an already-visible section.
- **Add the gesture listeners in the same effect as the observer** and clean them up together. Scrollbar-drag emits only `scroll`, so it does not release the lock; accepted edge, self-heals on the next wheel/touch.
- **The active item is the global max intersection ratio across all sections**, held in a persistent ref map updated every callback. Not the max among only the entries in the current batch (a batch omits sections that did not cross a threshold, and ratios are relative to each section's own size).
- **Retain the last-active section when nothing intersects.** Never snap back to the first section.
- **Browser-mode component tests cannot drive real observer + scroll geometry.** Where browser-mode component tests still exist, cover the click contract there; verify scroll behavior manually in Storybook or a real browser at the reported viewport.
