# Prerequisite inventory

Things Leo's skills presuppose exist in a target repo. Each is detected by content grep (works with any folder names), then installed from `prereqs/templates/<id>/`.

## Conventions

- `$PLUGIN` = plugin root. Templates live at `$PLUGIN/prereqs/templates/<id>/`.
- **Override a path**: the repo may carry `.claude/prereqs.json` as `{ "<id>": { "path": "<dir or file>" } }`. If the key is missing, use the default path. When neither exists and the repo layout differs, locate the nearest existing sibling of the same kind (`packages/*/src`, `src/lib`, `src/shared`) and ask once.
- **AUTO** = copy, adapt the named imports, done; no question. **ASK** = the template carries `TODO(ask)` markers; resolve each question before installing, then delete the marker.
- Detection commands use `G='grep -rlE --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist'`. Empty output = missing. Detection checks content, never a path.
- Verify commands run from the repo root; substitute the repo's test runner for `vitest` if it differs.
- Biome rules need Biome 2.x (`plugins` in `biome.json`).

## Summary

| id | kind | mode | default path |
|---|---|---|---|
| unwrap-nullable | code-helper | AUTO | `src/shared/schemas/unwrap-nullable.ts` |
| internal-error | code-helper | AUTO | `src/shared/errors/internal-error.ts` |
| logger-port | wrapper | AUTO | `src/shared/logging/logger.port.ts` |
| fe-logger-context | wrapper | AUTO | `src/shared/logging/logger-context.tsx` |
| fake-document-client | test-double | AUTO | `src/shared/testing/fake-document-client.ts` |
| dynamodb-update-expression | code-helper | AUTO | `src/shared/dynamodb/update-expression.ts` |
| playwright-mock-api | test-double | AUTO | `e2e/_fixtures/mock-api.ts` |
| biome-no-as-cast | lint-config | AUTO | `biome-plugins/leo-no-as-cast.grit` |
| biome-no-observability-assertions | lint-config | AUTO | `biome-plugins/no-observability-assertions.grit` |
| module-generator | generator | ASK | `scripts/gen-module.ts` + `scripts/gen-module/` |
| es-module-generator | generator | ASK | `scripts/gen-es-module.ts` + `scripts/gen-es-module/` |
| guard-module-boundary | guard-test | ASK | `src/modules/__tests__/module-boundary.test.ts` |
| guard-module-cycles | guard-test | ASK | `src/modules/__tests__/module-cycles.test.ts` |
| guard-repository-naming | guard-test | ASK | `src/modules/__tests__/repository-naming.test.ts` |
| guard-cross-module-queries | guard-test | ASK | `src/modules/__tests__/cross-module-queries.test.ts` |
| shared-constants-guards | code-helper | ASK | `packages/constants/src/<topic>.constants.ts` |
| money-primitive | code-helper | ASK | `src/shared/money/money.ts` |
| vendor-logger-adapter | wrapper | ASK | `src/shared/logging/vendor-logger.adapter.ts` |
| lambda-handler-wrapper | wrapper | ASK | `src/shared/lambda/wrap-handler.ts` |
| biome-no-vendor-sdk-import | lint-config | ASK | `biome-plugins/no-vendor-sdk-import.grit` |
| biome-no-mock-own-modules | lint-config | ASK | `biome-plugins/no-mock-own-modules.grit` |
| biome-no-registry-outside-wiring | lint-config | ASK | `biome-plugins/no-registry-outside-wiring.grit` |
| test-providers | wrapper | ASK | `src/testing/test-providers.tsx` |
| glossary-module | config | ASK | `<module>/glossary.ts` |
| vitest-node-browser-split | config | ASK | `vitest.config.ts` + `vitest.browser.config.ts` |
| env-name-list | config | ASK | `infra/config/env-names.ts` |
| lazy-secret | code-helper | ASK | `src/shared/secrets/get-secret-lazy.ts` |
| notifier | wrapper | ASK | `src/shared/notifier/notifier.ts` |
| api-client-request | config | ASK | `api-client/<app>/<endpoint>.http` |
| pre-push-typecheck | config | ASK | `.husky/pre-push` |

Install order: `internal-error`, `logger-port`, then the rest (templates import those two by relative path; rewrite the import to the installed location).

---

Per-prerequisite details (detect, install, verify, questions) live in `prereqs/inventory/<id>.md`; read only the id you are installing.
