# Biome plugins (GritQL, syntax-only)

Every rule has `__fixtures__/<rule>/{bad,good}.ts[x]`; `test.sh <biome-binary>` fails if a bad fixture is not flagged or a good one is.

## Tiers
- **Tier 1 (registered by `bootstrap`):** `no-as-cast`, `no-undefined-assignment`, `no-single-letter-identifier`, `no-locale-string-methods`, `no-dynamodb-scan`, `no-console-log-warn`, `no-dynamic-error-message`, `no-state-reexposing-getter`, `no-static-async-method`, `no-switch-without-default`, `no-switch-default-without-never`.
- **Tier 2 (copied, NOT registered):** the other 35 rules. They are heuristic (literal names such as `router`/`fields`), need `overrides[].includes` to exempt token/primitive/adapter files, or match code that is only wrong in some layers. Register one at a time after reading its `.grit` header.

## Adoption cost: existing hits in a mature repo
Hits per rule measured on one mature monorepo (8,500 `.ts`/`.tsx` files, 2026-11-03). Sampled hits were genuine violations, not false positives; your counts will differ. `scripts/install.py biome-pack` measures this on the target repo and registers only rules at or under `--threshold` (default 500).

| Hits | Rules |
|---|---|
| > 1000 | no-single-letter-identifier (3.9k), no-as-cast (2.6k) |
| 100-1000 | no-console-log-warn, no-dynamic-error-message, no-undefined-assignment, no-hex-color-literal, no-called-with-assertion, no-raw-tailwind-spacing, no-screaming-case-list, no-arbitrary-tailwind-size, no-switch-without-default |
| 10-99 | no-declare-then-assign-constructor, no-module-level-let, no-raw-table-elements, no-inline-query-key, no-switch-default-without-never, no-render-smoke-test-name, no-expect-in-story-play, no-literal-motion-duration, no-locale-string-methods, no-dynamodb-scan, no-raw-form-elements, no-bare-uuid-entity-id, no-state-reexposing-getter, no-silent-pass-catch, no-envelope-typed-execute |
| 1-9 | no-partial-on-nullable-schema, no-onclick-navigate, no-link-onclick-without-href, no-camelcase-numeric-constant, no-static-async-method, no-sentry-capture, no-enum-type-from-z-infer, no-svg-import, no-repo-extends-persistence, no-original-display-wrapper |
| 0 | no-use-mock-data-toggle, no-route-factory-test-deps-seam, no-returntype-of-module-factory, no-repo-private-normalize, no-list-by-method, no-handler-free-function-with-deps, no-handler-deps-on-handler, no-fields-update, no-enabled-on-is-valid, no-bare-use-require-permission |

A rule with hundreds or thousands of existing hits cannot be switched on as an error in an existing repo. Adopt it for new code only (`biome lint --changed` in CI), or leave it unregistered until the backlog is paid down.
