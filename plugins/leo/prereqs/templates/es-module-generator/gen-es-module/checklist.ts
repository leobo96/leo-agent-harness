import type { EsNames } from "./es-names";

export function renderEsChecklist(
  names: EsNames,
  opts: { fileCount: number; addedSubdomain: boolean },
): string {
  const { agType, entity, name, plural, pluralPascal } = names;
  const subdomainLine = opts.addedSubdomain
    ? `Added "${agType}" to WealthSubdomain in src/_shared/wealth-event.ts.`
    : `"${agType}" was already a WealthSubdomain member.`;

  return `✅ Created ${opts.fileCount} files under apps/wealth-es/src/{modules/${plural},_projections/${plural}}/
   ${subdomainLine}

NEXT — wiring (none of this was written for you):

0. Type check from the repo root:
     pnpm check

1. Replace the template's fields (name, notes, value) with the entity's real
   ones, keeping each event, the replay in ${plural}.eventStoreRepo.ts and the
   projector in step; the repository parity test fails until they agree.

2. Package exports — apps/wealth-es/src/index.ts:
     create${pluralPascal}Module, ${pluralPascal}Module, ${entity},
     ${entity}Projector, ${entity}ReadModel, ${names.entityCamel}SubdomainConfig

3. Persistence (its own issue): a read-model table behind
   I${pluralPascal}ProjectionRepository, the stream trigger that calls
   handle${entity}Event, and the subdomain-config entry in
   apps/wealth-es/functions/_lib/subdomain-registry.ts.

4. Serving it from plannix-services (its own issue): never re-create the
   module there. plannix-services' DI registry (DependencyRegistry.ts) calls
   create${pluralPascal}Module directly — no host module — passing the shared
   event store and client_logger, plus publisher once the subdomain has an
   envelope mapper in core/events/${name}-event.envelope.ts. If the host still keeps the rows in
   its own table, add ${plural}.dynamoRepo.ts (I/O only) with ${plural}.table.ts,
   ${plural}.sanitizer.ts and ${plural}.serializer.ts (${entity}Serializer.fromRow
   returns the aggregate, toRow takes it; one ${entity}Row type, no DAO), take WealthModuleDeps<"<key>">,
   add the key to WealthPersistenceFlags and pick the repo per mode.

Note: until step 3 lands nothing calls the side effect or the projection
repository, so \`pnpm knip\` reports them as unused. That is expected.
`;
}
