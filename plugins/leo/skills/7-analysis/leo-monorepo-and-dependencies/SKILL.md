---
name: leo-monorepo-and-dependencies
description: Use when typechecking or speeding up a pnpm/turbo monorepo, adding or upgrading a dependency, resolving a lockfile conflict, judging whether two packages share a dependency version, or when Biome or a Grit plugin makes CI lint slow, needs registering or scoping.
---

# Monorepo and dependencies

## Typechecking
- **The root check is the completion signal, run per `Typecheck policy`** (with `pre-push hook` the hook runs it, not the agent). A per-package `tsc` only sees its own `include`; sibling packages with their own tsconfig (e.g. a Lambda glue layer, shared libs) can be red while it reads 0. Package-level tsc is a fast inner loop, never the completion signal.
- **Force the root check** (`TURBO_FORCE=true`, or the repo's equivalent) when it runs, before claiming "0 errors": turbo caches each package by its own input hash, so an untouched consumer stays cached-green against a contract that no longer compiles.

## Dependencies
- **Surface a new dependency as a decision before `pnpm add`**: name, why, footprint, release channel (flag dev/preview ones), and the no-dep alternative even if worse. It must not first appear as a line in a diff.
- **A peer range is not what got installed.** pnpm satisfies a peer with the lowest fit and can nest a private copy. Before claiming two packages share a major, read the resolution from the consuming package (`node -p "require('<pkg>/node_modules/<dep>/package.json').version"`; the `.pnpm` directory name encodes resolved peers). Verify with the real edit and the package's own `tsc`, not a synthetic probe. A leftover old major is not "the upgrade failed" until you trace which importer wants it.
- **Never resolve a lockfile conflict by deleting it and running a plain `pnpm install`**: that floats every caret range and ships unrelated upgrades that surface as unrelated flaky tests. Check out the base's lockfile, run `pnpm install --lockfile-only`, check `git diff origin/<base> -- pnpm-lock.yaml | grep -E "^[+-]\s+specifier:"` so every delta is intentional, then `pnpm install --frozen-lockfile`.
- **Reverting a caret range does not downgrade the lock.** To pull a floated cluster back, reset the lockfile to the base and re-apply only genuine deltas. For one dep a transitive keeps floating, use an exact override pin; overriding a meta-package can break sub-package peer resolution, so lock-reset those instead.
- **Catalog/version drift** (a shared-version checker such as sherif): resolve to the higher version and check root overrides that may already force one.

- **Internal workspace packages expose files through `exports` subpaths, never a root barrel**: tests and dev servers do not tree-shake, so a barrel loads every re-export (~15s cold measured). Use pattern exports with one string target per condition (no array fallbacks) and one extension per folder; ban the root with Biome `noRestrictedImports`. Published libraries keep one root barrel and `sideEffects: false`.

## Faster tsc
- **First find which command is slow** (`time` the package check vs the root turbo check; `tsc --noEmit --listFiles` bucketed by dependency). Attack the process that is actually slow.
- **Works: per-symbol `package.json` `exports`** when a workspace barrel mixes FE-safe and BE-only code; consumers otherwise pay the BE-only types' check cost even with `import type`. Trace the chain with `pnpm why <dep>`.
- **Works: flatten sub-barrels** (`export *` to named re-exports with inline `type`), **never package roots**: flattening a root made tsc several times slower. Rank by barrels times import sites; skip packages with few consumers.
- **Does not work: TypeScript project references** on a package already fast under root `incremental` (more tsbuildinfo I/O, forced `.d.ts` emit); and **detaching a big type from `z.infer` of a large discriminated union**, which just moves the cost to consumer sites. Watch for agents "suppressing noise" by excluding stories/tests: silent coverage loss.
- **Measure** with raw `pnpm exec tsc --noEmit`, 10 cold iterations after a discarded warmup, report the median (`--filter` hits the turbo cache).

## Biome and Grit plugins
- **Prefer keeping Grit plugins out of the PR gate** (a repo whose gate runs them, see `leo-testing` → `references/where-tests-run.md`, states so in its keys). They cost CPU on every node they match. Gate PRs with `biome check --skip=plugin` (built-in rules, seconds) and run `biome lint --only=plugin` post-push; skipped plugins do not turn their `biome-ignore lint/plugin` comments into unused-suppression warnings.
- **Measure each plugin's CPU before registering it:** a rule with zero hits is not free (one cost +21 CPU-s). Time `biome lint` with only that plugin against a no-plugin baseline in `user+sys`, and scope `includes` to the files it can match; rewriting the regex did not help, the cost is per node.
- **A plugin's severity lives in its `.grit` file.** A rule with existing hits that CI would fail on (`--error-on-warnings`) goes in as a `warn` copy until cleaned up; fixing every hit can mean thousands of files, so count them first.
- **A Grit `r"…"` must match the whole text:** wrap it in `(?s).*….*`. Dropping the wrappers silences the rule with no error, so re-run a bad/good fixture after any regex edit.
- **A `biome-ignore` covers the next node, or a `-start`/`-end` range,** so the comment can sit several lines above the flagged call; one for a rule that no longer runs fails `--error-on-warnings`.
