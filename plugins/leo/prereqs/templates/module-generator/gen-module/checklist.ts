import type { DerivedNames } from "./derive-names";

export function renderChecklist(
  names: DerivedNames,
  opts: { userOwned: boolean; routes: boolean; fileCount: number },
): string {
  const { entity, folder, modulePascal, moduleCamel, tableEnv } = names;
  const token = `module_${folder.replace(/-/g, "_")}`;
  const keys = opts.userOwned ? "pk: userSub, sk: id" : "pk: id";

  const routeStep = opts.routes
    ? `3. Register the route — src/apps/main-api/app.ts:
     app.route("/", ${moduleCamel}Routes);`
    : `3. Routes — not generated.
     Re-run with --routes, then register it on src/apps/main-api/app.ts`;

  return `✅ Created apps/plannix-services/src/modules/${folder}/ (${opts.fileCount} files)

NEXT — wiring (none of this was written for you):

0. Type check from the repo root:
     pnpm check

1. DependencyList.ts — add to DependencyMap:
     ${token}: () => ${modulePascal}Module;

2. DependencyRegistry.ts — import + factory:
     import { create${modulePascal}Module } from "hono-apps/modules/${folder}/internal/${folder}.module.impl";
     ${token}: () => create${modulePascal}Module({ db: this.get("client_db") }),

${routeStep}

4. infra/stacks/frozen/tables.ts — ${modulePascal}Stack
     ${keys} — bind env ${tableEnv}

Note: until step 2 lands, nothing imports ${entity}, so \`pnpm knip\` reports
every generated file as unused. That is expected, not a template bug.
`;
}
