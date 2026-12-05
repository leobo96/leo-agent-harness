export type DerivedNames = {
  folder: string;
  entity: string;
  entityKebab: string;
  entityCamel: string;
  modulePascal: string;
  moduleCamel: string;
  tableEnv: string;
  idPrefix: string;
};

const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const PASCAL = /^[A-Z][A-Za-z0-9]*$/;
const PREFIX = /^[a-z][a-z0-9]*$/;

// Longest suffix wins, so "addresses" matches -sses before -es.
const PLURAL_RULES: readonly (readonly [RegExp, string])[] = [
  [/ies$/, "y"],
  [/sses$/, "ss"],
  // -ses is ambiguous: "buses"→"bus" but "expenses"→"expense". The -se
  // singular is the common case in this codebase, so -ses keeps the e and
  // sesExceptions lists the words that drop it.
  [/ses$/, "se"],
  [/(x|ch|sh)es$/, "$1"],
  [/s$/, ""],
] as const;

const sesExceptions = new Map([
  ["buses", "bus"],
  ["biases", "bias"],
  ["statuses", "status"],
  ["bonuses", "bonus"],
  ["campuses", "campus"],
]);

// Words that look plural but are not; stripping the s mangles them.
const alreadySingular = new Set(["cash", "data", "news", "series", "status"]);

function singularise(kebab: string): string {
  if (alreadySingular.has(kebab)) return kebab;

  const parts = kebab.split("-");
  const last = parts[parts.length - 1] ?? "";
  if (alreadySingular.has(last)) return kebab;

  const exception = sesExceptions.get(last);
  if (exception != null) {
    parts[parts.length - 1] = exception;
    return parts.join("-");
  }

  for (const [pattern, replacement] of PLURAL_RULES) {
    if (pattern.test(last)) {
      parts[parts.length - 1] = last.replace(pattern, replacement);
      return parts.join("-");
    }
  }
  return kebab;
}

function toKebab(pascal: string): string {
  return pascal
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

function toPascal(kebab: string): string {
  return kebab
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function toCamel(kebab: string): string {
  const pascal = toPascal(kebab);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

export function deriveNames(input: {
  name: string;
  entity?: string;
  prefix?: string;
}): DerivedNames {
  if (!KEBAB.test(input.name))
    throw new Error(
      `gen:module: "${input.name}" must be kebab-case, e.g. "rate-cards"`,
    );

  if (input.entity != null && !PASCAL.test(input.entity))
    throw new Error(
      `gen:module: --entity "${input.entity}" must be PascalCase, e.g. "RateCard"`,
    );

  if (input.prefix != null && !PREFIX.test(input.prefix))
    throw new Error(
      `gen:module: --prefix "${input.prefix}" must be lowercase letters, e.g. "rat"`,
    );

  // An --entity override renames the file and variable too, so the whole
  // module reads as one name rather than the override plus a mangled stem.
  const entityKebab =
    input.entity == null ? singularise(input.name) : toKebab(input.entity);

  return {
    folder: input.name,
    entity: input.entity ?? toPascal(entityKebab),
    entityKebab,
    entityCamel: toCamel(entityKebab),
    modulePascal: toPascal(input.name),
    moduleCamel: toCamel(input.name),
    tableEnv: `${input.name.replace(/-/g, "_").toUpperCase()}_TABLE_NAME`,
    idPrefix: input.prefix ?? entityKebab.replace(/-/g, "").slice(0, 3),
  };
}
