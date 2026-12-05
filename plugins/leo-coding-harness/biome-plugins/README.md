# Biome plugins (GritQL, syntax-only)

Every rule has `__fixtures__/<rule>/{bad,good}.ts[x]`; `test.sh <biome-binary>` fails if a bad fixture is not flagged or a good one is.

## Tiers
- **Tier 1 (registered by `leo-bootstrap`):** `leo-no-as-cast`, `leo-no-undefined-assignment`, `leo-no-single-letter-identifier`, `leo-no-locale-string-methods`, `leo-no-dynamodb-scan`, `leo-no-console-log-warn`, `leo-no-dynamic-error-message`, `leo-no-state-reexposing-getter`, `leo-no-static-async-method`, `leo-no-switch-without-default`, `leo-no-switch-default-without-never`.
- **Tier 2 (copied, NOT registered):** the other 38 rules. They are heuristic (literal names such as `router`/`fields`), need `overrides[].includes` to exempt token/primitive/adapter files, or match code that is only wrong in some layers. Register one at a time after reading its `.grit` header.

## Adoption cost: existing hits in a mature repo
Hits per rule measured on one mature monorepo (8,500 `.ts`/`.tsx` files, 2026-11-03). Sampled hits were genuine violations, not false positives; your counts will differ. `bin/leo-install.py biome-pack` measures this on the target repo and registers only rules at or under `--threshold` (default 500).

| Hits | Rules |
|---|---|
| > 1000 | leo-no-single-letter-identifier (3.9k), leo-no-as-cast (2.6k) |
| 100-1000 | leo-no-console-log-warn, leo-no-dynamic-error-message, leo-no-undefined-assignment, leo-no-hex-color-literal, leo-no-called-with-assertion, leo-no-raw-tailwind-spacing, leo-no-screaming-case-list, leo-no-arbitrary-tailwind-size, leo-no-switch-without-default, leo-handler-deps-repositories-only (220 of 548 core handlers; scope it to new modules, e.g. the roadmap-gift sandbox backend) |
| 10-99 | leo-no-declare-then-assign-constructor, leo-no-module-level-let, leo-no-raw-table-elements, leo-no-inline-query-key, leo-no-switch-default-without-never, leo-no-render-smoke-test-name, leo-no-expect-in-story-play, leo-no-literal-motion-duration, leo-no-locale-string-methods, leo-no-dynamodb-scan, leo-no-raw-form-elements, leo-no-bare-uuid-entity-id, leo-no-state-reexposing-getter, leo-no-silent-pass-catch, leo-no-envelope-typed-execute, leo-no-process-env-in-core (about 40 uses, measured with rg) |
| 1-9 | leo-no-partial-on-nullable-schema, leo-no-onclick-navigate, leo-no-link-onclick-without-href, leo-no-camelcase-numeric-constant, leo-no-static-async-method, leo-no-sentry-capture, leo-no-enum-type-from-z-infer, leo-no-svg-import, leo-no-repo-extends-persistence, leo-no-original-display-wrapper |
| 0 | leo-no-testing-library-render, leo-no-use-mock-data-toggle, leo-no-route-factory-test-deps-seam, leo-no-returntype-of-module-factory, leo-no-repo-private-normalize, leo-no-list-by-method, leo-no-handler-free-function-with-deps, leo-no-handler-deps-on-handler, leo-no-fields-update, leo-no-enabled-on-is-valid, leo-no-bare-use-require-permission |

A rule with hundreds or thousands of existing hits cannot be switched on as an error in an existing repo. Adopt it for new code only (`biome lint --changed` in CI), or leave it unregistered until the backlog is paid down.

## Suggested scope per rule
- `leo-no-dynamic-error-message`: production code only. Exempt tests, stories, e2e, mocks/fixtures, `scripts/` and seed tools by path in `overrides[].includes`.
