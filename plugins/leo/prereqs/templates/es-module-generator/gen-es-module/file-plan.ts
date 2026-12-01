import type { EsNames } from "./es-names";
import {
  readModelTemplate,
  engineTemplate,
  getByIdQueryTemplate,
  getByIdSchemaTemplate,
  listQueryTemplate,
  listSchemaTemplate,
  projectionRepoTemplate,
  projectorTemplate,
  sideEffectTemplate,
} from "./templates-read";
import {
  aggregateTestTemplate,
  commandsTestTemplate,
  engineTestTemplate,
  eventStoreRepoTestTemplate,
  moduleTestTemplate,
  projectionRepoTestTemplate,
  projectorTestTemplate,
  queriesTestTemplate,
  sideEffectTestTemplate,
} from "./templates-tests";
import {
  aggregateTemplate,
  commandsSchemaTemplate,
  declareCommandTemplate,
  editCommandTemplate,
  entitySchemaTemplate,
  findQueryTemplate,
  listStatesQueryTemplate,
  projectionsIndexTemplate,
  eventStoreRepoTemplate,
  eventsTemplate,
  indexTemplate,
  moduleImplTemplate,
  moduleInterfaceTemplate,
  projectionRepoInterfaceTemplate,
  removeCommandTemplate,
  repoInterfaceTemplate,
  subdomainConfigTemplate,
  upcastersTemplate,
} from "./templates-write";

export type GeneratedFile = { path: string; contents: string };

export const WEALTH_ES_SRC = "apps/wealth-es/src";

/** The two folders a subdomain owns; the overwrite guard refuses if either exists. */
export function subdomainRoots(names: EsNames): string[] {
  return [`${WEALTH_ES_SRC}/modules/${names.plural}`, `${WEALTH_ES_SRC}/_projections/${names.plural}`];
}

export function buildEsFilePlan(names: EsNames): GeneratedFile[] {
  const { name, plural } = names;
  const [base, projections] = subdomainRoots(names);
  const internal = `${base}/internal`;
  const core = `${internal}/core`;

  return [
    { path: `${base}/index.ts`, contents: indexTemplate(names) },
    { path: `${base}/subdomain-config.ts`, contents: subdomainConfigTemplate(names) },
    { path: `${internal}/${plural}.module.ts`, contents: moduleInterfaceTemplate(names) },
    { path: `${internal}/${plural}.module.impl.ts`, contents: moduleImplTemplate(names) },
    { path: `${internal}/__tests__/${plural}.module.test.ts`, contents: moduleTestTemplate(names) },
    { path: `${core}/events/${name}.events.ts`, contents: eventsTemplate(names) },
    { path: `${core}/domain/${name}.aggregate.ts`, contents: aggregateTemplate(names) },
    { path: `${core}/domain/__tests__/${name}.aggregate.test.ts`, contents: aggregateTestTemplate(names) },
    { path: `${core}/engine/${name}.engine.ts`, contents: engineTemplate(names) },
    { path: `${core}/engine/__tests__/${name}.engine.test.ts`, contents: engineTestTemplate(names) },
    { path: `${core}/repos/${plural}.repo.ts`, contents: repoInterfaceTemplate(names) },
    { path: `${core}/schemas/${name}.schema.ts`, contents: entitySchemaTemplate(names) },
    { path: `${core}/commands/${name}-commands.schema.ts`, contents: commandsSchemaTemplate(names) },
    { path: `${core}/commands/declare-${name}/declare-${name}.ch.ts`, contents: declareCommandTemplate(names) },
    { path: `${core}/commands/edit-${name}/edit-${name}.ch.ts`, contents: editCommandTemplate(names) },
    { path: `${core}/commands/remove-${name}/remove-${name}.ch.ts`, contents: removeCommandTemplate(names) },
    { path: `${core}/commands/__tests__/${name}-commands.test.ts`, contents: commandsTestTemplate(names) },
    { path: `${projections}/queries/get-${name}-by-id/get-${name}-by-id.qh.ts`, contents: getByIdQueryTemplate(names) },
    { path: `${projections}/queries/get-${name}-by-id/get-${name}-by-id.schema.ts`, contents: getByIdSchemaTemplate(names) },
    { path: `${projections}/queries/get-${plural}/get-${plural}.qh.ts`, contents: listQueryTemplate(names) },
    { path: `${projections}/queries/get-${plural}/get-${plural}.schema.ts`, contents: listSchemaTemplate(names) },
    { path: `${projections}/queries/__tests__/${name}-queries.test.ts`, contents: queriesTestTemplate(names) },
    { path: `${core}/queries/find-${name}/find-${name}.qh.ts`, contents: findQueryTemplate(names) },
    { path: `${core}/queries/list-${plural}/list-${plural}.qh.ts`, contents: listStatesQueryTemplate(names) },
    { path: `${internal}/implementations/${plural}.eventStoreRepo.ts`, contents: eventStoreRepoTemplate(names) },
    { path: `${internal}/implementations/__tests__/${plural}.eventStoreRepo.test.ts`, contents: eventStoreRepoTestTemplate(names) },
    { path: `${core}/events/${name}.upcaster.ts`, contents: upcastersTemplate(names) },
    { path: `${projections}/${name}.projector.ts`, contents: projectorTemplate(names) },
    { path: `${projections}/repos/${name}.read-model.ts`, contents: readModelTemplate(names) },
    { path: `${projections}/implementations/${plural}-projections.dynamoRepo.ts`, contents: projectionRepoTemplate(names) },
    { path: `${projections}/__tests__/${name}.projector.test.ts`, contents: projectorTestTemplate(names) },
    { path: `${projections}/implementations/__tests__/${plural}-projections.dynamoRepo.test.ts`, contents: projectionRepoTestTemplate(names) },
    { path: `${projections}/handle-${name}-event.ts`, contents: sideEffectTemplate(names) },
    { path: `${projections}/__tests__/handle-${name}-event.test.ts`, contents: sideEffectTestTemplate(names) },
    { path: `${projections}/index.ts`, contents: projectionsIndexTemplate(names) },
    { path: `${projections}/repos/${plural}-projection.repo.ts`, contents: projectionRepoInterfaceTemplate(names) },
  ];
}
