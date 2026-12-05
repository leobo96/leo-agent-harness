## es-module-generator
- **kind** generator · **mode** ASK · **requires** `module-generator` (it imports `gen-module/derive-names`; the installer installs it first).
- **Rule:** new event-sourced subdomains come from `pnpm gen:es-module`, never hand-written (skill `leo-ddd-fcis`).
- **Questions:** the import roots in the templates (`../../modules/...`, `_shared/apply-committed-event`, `wealth-db`) and the aggregate type registry the generator edits (`WealthSubdomain`).
- **Install:** `python3 "$PLUGIN/bin/leo-install.py" install es-module-generator`, then add `"gen:es-module": "pnpm exec tsx scripts/gen-es-module.ts"` to the root `package.json`.
- **Verify:** `pnpm exec vitest run scripts/gen-es-module`; `pnpm gen:es-module checking-accounts --prefix chkacc --dry-run` prints the derived names.
