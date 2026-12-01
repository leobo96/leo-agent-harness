---
name: leo-new-es-module
description: Use when scaffolding a new event-sourced subdomain with the repo's es-module generator (gen:es-module); installs the generator from the plugin if missing.
argument-hint: <name, kebab plural> [--prefix <id prefix>]
disable-model-invocation: true
---

Scaffold a new event-sourced subdomain: $ARGUMENTS

0. **Generator present?** Look for a `gen:es-module` script in the root `package.json` and `scripts/gen-es-module.ts`. If missing: `python3 "${CLAUDE_PLUGIN_ROOT}/scripts/leo-install.py" install es-module-generator` (it installs `module-generator` first and never overwrites), add `"gen:es-module": "pnpm exec tsx scripts/gen-es-module.ts"` to the root scripts, and adapt the import roots in the templates once. Read the repo's architecture doc for event-sourced modules before touching the output.
1. Run the repo's `gen:es-module` script with `--help` (via its Package manager, e.g. `pnpm gen:es-module --help`) for the current flags. Do not restate them from memory.
2. Ask for the name (kebab, plural, e.g. `checking-accounts`) if `$ARGUMENTS` is empty, and for the aggregate id prefix (`--prefix`, e.g. `chkacc`). Run with `--dry-run` first and confirm the derived subdomain, module, `agType` and prefix it prints.
3. Run the generator. Do not pass `--yes` unless the user already approved the derived names. It writes the files, registers the `agType`, formats them and runs the generated tests.
4. Walk the printed checklist one numbered step at a time. Replacing the template fields is the real work: change each event, the replay in the event-store repository and the projector together, and add a parity case per new event to the repository test.
5. Run the repo's Typecheck command (Orchestrator key; e.g. `pnpm check` from the root), then the subdomain's tests.

Never hand-write a subdomain when the script exists. If it cannot express what is needed, fix the templates rather than generating and then editing the files.
