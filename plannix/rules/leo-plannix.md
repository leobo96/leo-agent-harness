---
paths:
  - "apps/**"
  - "packages/**"
  - "infra/**"
---

# Plannix (personal)

## Zod / Schema Conventions

- Use `.nullable()` for optional DB-backed fields, not `.nullish()`, unless explicitly asked.
- Preserve wire contracts when refactoring types. Changes to wire shape require explicit sign-off.

## Module Boundaries

- Inside a module, import via internal relative paths, never via the module's own barrel (`index.ts`). Barrel self-imports create cycles.
- Scaffolding and refactors must keep files inside the target module folder unless I approve otherwise.
- Construct repos, clients, and config inside the module, and expose sealed catalog facades rather than raw DI tokens.

## Environment

- If the pre-push hook fails with hundreds of unrelated Zod type errors, suspect duplicate zod versions in the local pnpm store. Run `pnpm store prune && pnpm install` before investigating code.
