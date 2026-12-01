# Code style (deltas from the generic skills)

The generic rules apply unchanged: comments, `as` casts, nullish values, no single-letter names, naming data for what it is, constants, grouping with `Map` (`leo-typescript-core` and the core rules). Only what differs here:

- **Comments:** the JSDoc above an adapter export (and the header of `title.ts`) may run longer than 2 lines. It documents the external site's markup or the title formats the regexes depend on, and it lives with the code because it changes with it.
- **Label or lookup maps keyed by a union** use `satisfies Record<Union, V>`, so a new union member fails the build.
- **Type a nested element by indexing its parent** (`ListingSnapshot["films"][number]`) instead of declaring a parallel type that can drift.
- **When you extract something shared,** grep for and replace every occurrence. Two copies of a pattern are worse than none.
