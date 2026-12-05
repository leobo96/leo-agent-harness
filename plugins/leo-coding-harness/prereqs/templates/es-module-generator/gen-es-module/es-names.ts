import { deriveNames } from "../gen-module/derive-names";

export type EsNames = {
  /** kebab plural, e.g. "checking-accounts": the module and subdomain folder */
  plural: string;
  pluralPascal: string;
  pluralCamel: string;
  /** kebab singular, e.g. "checking-account": the per-entity file prefix */
  name: string;
  entity: string;
  entityCamel: string;
  /** snake singular, e.g. "checking_account": the WealthSubdomain member */
  agType: string;
  /** aggregate id prefix, e.g. "chkacc" */
  code: string;
};

/** Reuses gen:module's pluralisation so both generators agree on every name. */
export function deriveEsNames(input: {
  name: string;
  entity?: string;
  prefix?: string;
}): EsNames {
  const names = deriveNames(input);
  return {
    plural: names.folder,
    pluralPascal: names.modulePascal,
    pluralCamel: names.moduleCamel,
    name: names.entityKebab,
    entity: names.entity,
    entityCamel: names.entityCamel,
    agType: names.entityKebab.replace(/-/g, "_"),
    code: names.idPrefix,
  };
}
