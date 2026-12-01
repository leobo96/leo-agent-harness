---
name: leo-new-module
description: Use when scaffolding a new backend module (gen:module) or, with the es argument, a new event-sourced subdomain (gen:es-module); installs the generator from the plugin if the repo lacks it.
argument-hint: [es] <name, kebab, plural> [--prefix <id prefix>]
disable-model-invocation: true
---

# New module

Scaffold a new module: $ARGUMENTS

**First word `es`** → event-sourced subdomain: follow `references/es-module.md` (same arguments minus `es`) instead of the steps below.

## Steps

0. **Generator present?** Look for a `gen:module` script in the root `package.json` and `scripts/gen-module.ts`. If missing, install it from the plugin: `python3 "${CLAUDE_PLUGIN_ROOT}/bin/leo-install.py" install module-generator`, then add `"gen:module": "pnpm exec tsx scripts/gen-module.ts"` to the root scripts. It never overwrites existing files. The templates target the Pattern B layout (`modules/<name>/internal/{core,implementations}`); adapt the import roots in `scripts/gen-module/templates.ts` once, before the first run.
1. Run the repo's `gen:module` script with `--help` (via its Package manager, e.g. `pnpm gen:module --help`) for the current flags. Do not restate them from memory: the script is the source of truth.
2. Ask for the module name (kebab, plural) if `$ARGUMENTS` is empty. Confirm the derived entity name and id prefix the script prints.
3. Run the generator. Do not pass `--yes` unless the user already approved the derived names.
4. Walk the printed wiring checklist one numbered step at a time. The DI steps make the module reachable; the infra step needs a real table before anything works at runtime.
5. Run the repo's `Typecheck command` (root run per `Typecheck policy`; with `pre-push hook`, filtered to the touched packages) when the wiring is done.

Never hand-write a module folder when the script exists. If it cannot express what is needed, fix the templates rather than generating and then editing the files.
