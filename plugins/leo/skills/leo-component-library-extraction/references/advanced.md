# Component library: extraction scan, composition, audit traps, visual verification

## Extraction scan: reading class clusters

Raw clusters are mostly generic utility stacks (`flex flex-col gap-md`, 80+ uses). Those are idiomatic Tailwind with token values; wrapping them in a `Stack` adds an import for no gain, so they fail the "why is the existing one not enough" gate unless the repo already wants layout primitives. Candidates worth extracting are clusters with a **semantic role**: group by directory to see the intent (page container, form-field group, divided list, overlay body), then check whether a shared component already exists and is merely not used (migrate call-sites, do not create a second one).

## Evaluating composition and existing-component patterns

Run this in every Audit and before step 4 of Extract. Class-string counts alone miss most real candidates.
1. **Prop bundles first (highest yield).** For each library component, count call-sites passing the same prop set or the same value: `LinkComponent={Link}` 167 times means a provider, `variant="darker"` overridden in 44 of 47 uses means the default is wrong, the same Button `variant/size/padding` triple 90 times means a missing variant. Also count handler wiring repeated around a component (`field.onChange` + `field.onBlur`, `error={!!fieldState.error}`).
2. **Nested structure, not flat sequences.** Parse each file's JSX tree and compare nested shapes (4+ tags, 3+ files, props varying by data only). Flat tag-sequence and className-repeat scans were noise. If most hits are the library's own compounds, the markup is already extracted and the gap is in props and wiring. Script it in a scratchpad, never in the repo.
3. **Existing-component reuse.** List the library's components first. Then look for: wrappers that only rename or forward props, local re-implementations (card, stat tile, list row, empty state, tag, tab, filter, drawer, form-field block), raw HTML where a primitive exists. Verdict is "extend or migrate to the existing one", not "create".
4. **Library API quality, as consumers see it.** Count props per component and independent variant axes (a Button with ~20 axes, a Card with four overlapping padding axes, deprecated props still used 32 times). Signals of a weak API: consumers pass the same prop bundle 3+ times (missing preset/variant); the same `className` override 3+ times (missing variant); config objects or many `renderX` props that consumers work around; boolean modes that fork markup; parts always used together in one order (missing compound component).
5. **Repeated assemblies:** modals with one fixed shape (e.g. 16 delete-confirm wrappers), local components doing one job under three names, table column configs, form sections, chart wrappers (recharts breaks on wrapper components, so extract spreadable prop presets), inline SVG shapes (progress ring), duplicated helpers (`rg '^(export )?(const|function) ([a-z]\w+)'`, names in 3+ files; diff bodies by hashing).
6. **Per-candidate verdict:** leave / local helper / app-shared / change an existing library member / new library member (see "Abstraction is not promotion"), with a props/children sketch and the failed membership test if it stays out.

## Abstraction is not promotion

Finding duplication means "abstract it", not "add it to the library". Pick the lowest rung that removes the duplication:
1. **Leave it** (utility strings, look-alikes, one-offs).
2. **Local helper/hook** in the module that uses it.
3. **App-shared module** (domain-named, e.g. `DeleteConfirmModal`, a domain hook, a copy/format preset).
4. **Library default/variant/provider change** to an existing member (fix the wrong default, add the missing variant).
5. **New library member** (last resort).

A new library member must pass all of these: generic name and no domain, API or copy imports; used by 3+ consumers across 2+ modules (or apps) with the same intent; carries behavior or a11y that consumers would otherwise re-implement (focus, keyboard, ARIA, responsive, token mapping), not just a class string; a stable API with no per-caller flags; ownership, a story and tests are affordable. Cost of membership: every library component is public API, needs docs, a11y review and a migration path on change. If it fails any test, it stays at rung 3 or lower, even at 100+ uses.

Report each candidate with its rung and the failed test, and rank by **library value** (consumers x behavior carried x API stability), not by raw count.

## Audit traps (measurement errors that produced wrong conclusions)

| Trap | Fix |
|---|---|
| "Wrong default" read from call-sites that pass the prop (`showSeparator` 24 true / 1 false) | The ratio that matters is call-sites passing the prop over ALL usages of the component (24 of ~335 = a correct opt-in). Count usages of the tag first; a default is wrong only when most usages override it. |
| Prop-name grep counts local variables and other components (`isCompact` 51, `isLarge` 360, `Callout.showIcon` 32 of 27) | Count only the prop declared on the component's props type and passed on its JSX tag. A numerator larger than the denominator means the grep matched a second component. |
| Boolean "mode" count taken from the regex alone (177) | Split state flags (`isLoading`, `isError`, `isActive`) from presence toggles for one part (`showIcon`, `showArrow`, `noBorder`) from real forks. Only a prop that swaps the whole layout is a variant candidate; check the component body for the branch. |
| "N components without stories" counted by sibling file | Drop files that export no component (hooks, maps, fixtures), then drop parts whose parent's stories already render them. A child gets a story only for states its parent cannot reach. Report the remainder as "not named in any nearby story", not as a gap. |
| Raw-element and class-cluster counts reported without the denominator | Report library usages beside raw ones (28 raw `<button>` vs 843 `Button`) so adoption reads as a ratio. |
| BSD `sed` has no `\U`; `cd` inside a worktree drifts between calls | Case-convert in python; use absolute paths and `pnpm -C` or `git -C`. |
| A prop bundle found by count (`Button asChild` 121) not traced to its child | Look at what the bundle wraps: 118 of 121 wrap `<Link href>`, which points to a link-button preset (rung 4), not 121 separate overrides. |
| `className` kept on a library component "for layout" | Forbidden. Count the overrides before removing it: they split into placement (wrapper div), size/width/touch (existing props), library-owned looks (variants: chip, selected, open state) and feature skins (named variants). Classes already on the component (`relative`, `group`, a `pointer-coarse` touch area) are redundant: delete, do not port. |
| `Omit<Union, K>` on a props union | Collapses the discriminated branches (an icon-only size that requires `aria-label`); omit on each member (`T extends unknown ? Omit<T, K> : never`). |
| `as const` config with `compoundVariants` | The readonly array fails cva's mutable type; spread the config into `cva` and put `compoundVariants` outside the `as const`. |
| Class order inside a cva variant vs another axis (`rounded-full` in a variant, `rounded` axis default `rounded-md`) | The later axis wins; never set a property in a variant that another axis owns, make the caller pass the axis prop. |

## Verifying a migration visually (before/after)

- **One temp composite story, not one load per story.** Add an untracked `zz-tmp-all/all.stories.tsx` to both the base checkout and the branch: `import.meta.glob([...story files of the touched dirs], { eager: true })`, `composeStories(mod)` for each, render every story in a `<section data-cell="file::Story">`. Set `STORYBOOK_STORIES_GLOB` to that one file. Then per width (1440, 390) take one page load per server and one element screenshot per cell, md5 them. 651 stories x 2 widths x 2 servers (~2600 loads) becomes 4 loads. Delete the temp file from both trees afterwards.
- **Shard it when heavy.** One page with ~650 stories reached 3.6 GB in the browser and never finished a pass. Make the temp story read `?shard=i&total=N` from `window.location.search` and render only cells where `index % total === i` (N=8 gave ~80 cells/page, <1 GB). The shoot script loops shards x widths x 2 runs, keyed by `width|cell-id`. The story id is `all--everything` (no `zz-tmp-all-` prefix: the title comes from the file name). Write the runner as a script file run with `nohup`, and quote Python/heredoc bodies (`<<'EOF'`) so `&` and `${}` in URLs are not parsed by zsh.
- **Lazy-load per shard, never eager.** `import.meta.glob(patterns)` WITHOUT `{ eager: true }`; the story loads only its shard's files (`entries.filter((_, i) => i % total === shard)`, `await load()`, `composeStories`, then `setCells`). Eagerly importing all ~90 story files crashed the browser (3.6 GB) before one cell rendered. Check one shard by hand first (cell count > 0) before the full run.
- **Robust capture loop.** Wait for `[data-cell]`, poll the count until stable, collect ids with one `page.evaluate`, then screenshot each by `[data-cell="id"]` inside its own try/catch. Iterating `locator.all()` while the shard keeps rendering threw `getAttribute: Timeout` and killed the whole run.
- **Checkpoint so a crash never restarts from zero.** Write the result JSON after every shard (not at the end), keep PNGs on disk, and on start skip any `width|shard|run` already recorded (store a `done` list in the JSON). Run base and branch as separate steps with a marker file each (`cells-before.done`, `cells-after.done`) so a rerun resumes at the first missing marker. Never let the runner auto-continue to the branch side if the base side logged `shard fail`.
- **Cap memory (default 8 GB):** run ONE Storybook at a time (base first, kill it by PID, then the branch), one browser, one page. Two Storybooks plus a 4-page browser pool exhausted RAM.
- **Flake control:** shoot each cell twice per side; call it a diff only when both shots of each side agree and the sides differ. Wait for fonts and images (a "before" captured while the cold server still showed a spinner looked like a regression).
- **Look at every real diff.** Two true regressions only showed up this way: a text-variant back link that turned brand blue (use `text_plain` to inherit colour), and an icon gap that grew from 2px to 4px (needed a `gap: xxs` step).
- Kill servers by PID (`kill -9` for `storybook/dist/bin/dispatcher.js`, `pkill` is forbidden), and check `lsof -iTCP -sTCP:LISTEN` is empty.
