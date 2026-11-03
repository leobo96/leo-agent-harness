import type { DerivedNames } from "./derive-names";
import {
  addCommandTemplate,
  commandsSchemaTemplate,
  dynamoRepoTemplate,
  editCommandTemplate,
  entityTemplate,
  entityTestTemplate,
  getByIdQueryTemplate,
  getByIdSchemaTemplate,
  indexTemplate,
  listQueryTemplate,
  listSchemaTemplate,
  moduleImplTemplate,
  moduleInterfaceTemplate,
  removeCommandTemplate,
  repoTemplate,
  resetCommandTemplate,
  routesTemplate,
  serializerTemplate,
  serializerTestTemplate,
  tableTemplate,
} from "./templates";

export type GeneratedFile = { path: string; contents: string };

const APP_ROOT = "apps/plannix-services/src";

export function buildFilePlan(
  names: DerivedNames,
  opts: { userOwned: boolean; routes: boolean },
): GeneratedFile[] {
  const { entityKebab, folder } = names;
  const base = `${APP_ROOT}/modules/${folder}`;
  const internal = `${base}/internal`;
  const core = `${internal}/core`;

  const files: GeneratedFile[] = [
    { path: `${base}/index.ts`, contents: indexTemplate(names) },
    {
      path: `${internal}/${folder}.module.ts`,
      contents: moduleInterfaceTemplate(names, opts),
    },
    {
      path: `${internal}/${folder}.module.impl.ts`,
      contents: moduleImplTemplate(names, opts),
    },
    {
      path: `${core}/domain/${entityKebab}.entity.ts`,
      contents: entityTemplate(names),
    },
    {
      path: `${core}/domain/__tests__/${entityKebab}.entity.test.ts`,
      contents: entityTestTemplate(names),
    },
    {
      path: `${core}/repos/${folder}.repo.ts`,
      contents: repoTemplate(names, opts),
    },
    {
      path: `${core}/commands/${entityKebab}-commands.schema.ts`,
      contents: commandsSchemaTemplate(names),
    },
    {
      path: `${core}/commands/add-${entityKebab}/add-${entityKebab}.ch.ts`,
      contents: addCommandTemplate(names, opts),
    },
    {
      path: `${core}/commands/edit-${entityKebab}/edit-${entityKebab}.ch.ts`,
      contents: editCommandTemplate(names, opts),
    },
    {
      path: `${core}/commands/remove-${entityKebab}/remove-${entityKebab}.ch.ts`,
      contents: removeCommandTemplate(names, opts),
    },
    {
      path: `${core}/commands/reset-${folder}/reset-${folder}.ch.ts`,
      contents: resetCommandTemplate(names, opts),
    },
    {
      path: `${core}/queries/get-${entityKebab}-by-id/get-${entityKebab}-by-id.qh.ts`,
      contents: getByIdQueryTemplate(names, opts),
    },
    {
      path: `${core}/queries/get-${entityKebab}-by-id/get-${entityKebab}-by-id.schema.ts`,
      contents: getByIdSchemaTemplate(names),
    },
    {
      path: `${core}/queries/get-${folder}/get-${folder}.qh.ts`,
      contents: listQueryTemplate(names, opts),
    },
    {
      path: `${core}/queries/get-${folder}/get-${folder}.schema.ts`,
      contents: listSchemaTemplate(names),
    },
    {
      path: `${internal}/implementations/${folder}.dynamoRepo.ts`,
      contents: dynamoRepoTemplate(names, opts),
    },
    {
      path: `${internal}/implementations/${folder}.table.ts`,
      contents: tableTemplate(names, opts),
    },
    {
      path: `${internal}/implementations/${folder}.serializer.ts`,
      contents: serializerTemplate(names, opts),
    },
    {
      path: `${internal}/implementations/__tests__/${folder}.serializer.test.ts`,
      contents: serializerTestTemplate(names, opts),
    },
  ];

  if (opts.routes)
    files.push({
      path: `${APP_ROOT}/apps/main-api/routes/${folder}.routes.ts`,
      contents: routesTemplate(names, opts),
    });

  return files;
}
