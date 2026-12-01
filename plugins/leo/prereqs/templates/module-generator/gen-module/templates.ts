import type { DerivedNames } from "./derive-names";

export function entityTemplate(names: DerivedNames): string {
  const { entity, idPrefix } = names;
  return `import { randomUUID } from "node:crypto";
import { Money } from "hono-apps/_shared/primitives/Money";
import type { Currency } from "px-const";

export type ${entity}State = {
  id: string;
  name: string;
  value: Money;
  quantity: number;
  created_at: string;
  last_update: string;
  deleted: boolean;
};

export class ${entity} {
  #state: ${entity}State;

  static create(input: {
    id?: string;
    name: string;
    value: number;
    currency: Currency;
    quantity: number;
    now?: string;
  }): ${entity} {
    const timestamp = input.now ?? new Date().toISOString();

    return new ${entity}({
      id: input.id ?? \`${idPrefix}_\${randomUUID()}\`,
      name: input.name,
      value: Money.create({ value: input.value, currency: input.currency }),
      quantity: input.quantity,
      created_at: timestamp,
      last_update: timestamp,
      deleted: false,
    });
  }

  constructor(state: ${entity}State) {
    this.#state = state;
  }

  get snapshot(): ${entity}State {
    return { ...this.#state };
  }

  private mutate(fields: Partial<${entity}State>): void {
    this.#state = { ...this.#state, ...fields };
  }

  edit(fields: {
    name?: string;
    value?: number;
    currency?: Currency;
    quantity?: number;
  }): void {
    const current = this.#state.value;

    this.mutate({
      ...(fields.name != null && { name: fields.name }),
      ...((fields.value != null || fields.currency != null) && {
        value: Money.create({
          value: fields.value ?? current.value,
          currency: fields.currency ?? current.currency,
        }),
      }),
      ...(fields.quantity != null && { quantity: fields.quantity }),
    });
  }

  touch(now: string): void {
    this.mutate({ last_update: now });
  }

  delete(): void {
    this.mutate({ deleted: true });
  }
}
`;
}

export function serializerTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, entityCamel, folder, modulePascal } = names;
  const keyArg = opts.userOwned ? ", userId: string" : "";
  const keyField = opts.userOwned ? "      userSub: userId,\n" : "";

  return `import { Money } from "hono-apps/_shared/primitives/Money";
import { ${entity} } from "hono-apps/modules/${folder}/internal/core/domain/${entityKebab}.entity";
import type { ${entity}Row } from "hono-apps/modules/${folder}/internal/implementations/${folder}.table";

export class ${modulePascal}Serializer {
  static fromRow(row: ${entity}Row): ${entity} {
    return new ${entity}({
      id: row.id,
      name: row.name,
      value: Money.create({ value: row.value, currency: row.currency }),
      quantity: row.quantity,
      created_at: row.created_at,
      last_update: row.last_update,
      deleted: row.deleted,
    });
  }

  static toRow(${entityCamel}: ${entity}${keyArg}): ${entity}Row {
    const state = ${entityCamel}.snapshot;

    return {
${keyField}      id: state.id,
      name: state.name,
      currency: state.value.currency,
      value: state.value.value,
      quantity: state.quantity,
      created_at: state.created_at,
      last_update: state.last_update,
      deleted: state.deleted,
    };
  }
}
`;
}

export function repoTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, entityCamel, folder, modulePascal } = names;
  const owner = opts.userOwned ? "userId: string, " : "";

  return `import type { ${entity} } from "hono-apps/modules/${folder}/internal/core/domain/${entityKebab}.entity";

/** Persistence primitives only. Removal is the \`deleted\` flag, so \`save\` covers it. */
export interface I${modulePascal}Repository {
  get_all: (${owner}includeDeleted?: boolean) => Promise<${entity}[]>;
  find: (${owner}id: string, includeDeleted?: boolean) => Promise<${entity} | undefined>;
  save: (${owner}${entityCamel}: ${entity}) => Promise<${entity}>;
}
`;
}

export function commandsSchemaTemplate(names: DerivedNames): string {
  const { entity, entityKebab, folder, modulePascal, moduleCamel } = names;
  return `import { currencies } from "px-const";
import { z } from "zod";

const ${moduleCamel}CommandList = [
  "add-${entityKebab}",
  "edit-${entityKebab}",
  "remove-${entityKebab}",
  "reset-${folder}",
] as const;
const ${moduleCamel}CommandListSchema = z.enum(${moduleCamel}CommandList);

export const add${entity}CommandSchema = z.object({
  command: z.literal(${moduleCamel}CommandListSchema.enum["add-${entityKebab}"]),
  data: z.object({
    id: z.string().optional(),
    name: z.string(),
    currency: z.enum(currencies),
    value: z.number().describe("in eur"),
    quantity: z.number(),
  }),
});

type Add${entity}Command = z.infer<typeof add${entity}CommandSchema>;
export type Add${entity}Input = Add${entity}Command["data"];

const edit${entity}CommandSchema = z.object({
  command: z.literal(${moduleCamel}CommandListSchema.enum["edit-${entityKebab}"]),
  data: z.object({
    id: z.string(),
    fields: z
      .object({
        name: z.string(),
        currency: z.enum(currencies),
        value: z.number().describe("in eur"),
        quantity: z.number(),
      })
      .partial(),
  }),
});

type Edit${entity}Command = z.infer<typeof edit${entity}CommandSchema>;
export type Edit${entity}Input = Edit${entity}Command["data"];

const remove${entity}CommandSchema = z.object({
  command: z.literal(${moduleCamel}CommandListSchema.enum["remove-${entityKebab}"]),
  data: z.object({ id: z.string() }),
});

const reset${modulePascal}CommandSchema = z.object({
  command: z.literal(${moduleCamel}CommandListSchema.enum["reset-${folder}"]),
  data: z.object({}).optional(),
});

export const ${moduleCamel}CommandsSchema = z.discriminatedUnion("command", [
  add${entity}CommandSchema,
  edit${entity}CommandSchema,
  remove${entity}CommandSchema,
  reset${modulePascal}CommandSchema,
]);
`;
}

export function addCommandTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, folder, modulePascal } = names;
  const sig = opts.userOwned ? "userId: string, input" : "input";
  const call = opts.userOwned ? "userId, " : "";

  return `import type { Add${entity}Input } from "hono-apps/modules/${folder}/internal/core/commands/${entityKebab}-commands.schema";
import { ${entity} } from "hono-apps/modules/${folder}/internal/core/domain/${entityKebab}.entity";
import type { I${modulePascal}Repository } from "hono-apps/modules/${folder}/internal/core/repos/${folder}.repo";

export class Add${entity}Command {
  constructor(private deps: { repo: I${modulePascal}Repository }) {}

  async execute(${sig}: Add${entity}Input): Promise<void> {
    await this.deps.repo.save(
      ${call}${entity}.create({
        id: input.id,
        name: input.name,
        value: input.value,
        currency: input.currency,
        quantity: input.quantity,
      }),
    );
  }
}
`;
}

export function editCommandTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, entityCamel, folder, modulePascal } = names;
  const sig = opts.userOwned ? "userId: string, input" : "input";
  const call = opts.userOwned ? "userId, " : "";

  return `import { NotFoundError } from "be-utils/LambdaErrors";
import type { Edit${entity}Input } from "hono-apps/modules/${folder}/internal/core/commands/${entityKebab}-commands.schema";
import type { I${modulePascal}Repository } from "hono-apps/modules/${folder}/internal/core/repos/${folder}.repo";

export class Edit${entity}Command {
  constructor(private deps: { repo: I${modulePascal}Repository }) {}

  async execute(${sig}: Edit${entity}Input): Promise<void> {
    const ${entityCamel} = await this.deps.repo.find(${call}input.id);

    if (${entityCamel} == null)
      throw new NotFoundError(
        \`📦❌ Edit${entity}Command: No item retrieved with id \${input.id}\`,
      );

    ${entityCamel}.edit({
      name: input.fields.name,
      value: input.fields.value,
      currency: input.fields.currency,
      quantity: input.fields.quantity,
    });

    await this.deps.repo.save(${call}${entityCamel});
  }
}
`;
}

export function removeCommandTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityCamel, folder, modulePascal } = names;
  const sig = opts.userOwned ? "userId: string, id: string" : "id: string";
  const call = opts.userOwned ? "userId, " : "";

  return `import { NotFoundError } from "be-utils/LambdaErrors";
import type { I${modulePascal}Repository } from "hono-apps/modules/${folder}/internal/core/repos/${folder}.repo";

/** Removal is a tombstone, not a delete: the row survives for audit. */
export class Remove${entity}Command {
  constructor(private deps: { repo: I${modulePascal}Repository }) {}

  async execute(${sig}): Promise<void> {
    const ${entityCamel} = await this.deps.repo.find(${call}id);

    if (${entityCamel} == null)
      throw new NotFoundError(
        \`📦❌ Remove${entity}Command: No item retrieved with id \${id}\`,
      );

    ${entityCamel}.delete();
    await this.deps.repo.save(${call}${entityCamel});
  }
}
`;
}

export function resetCommandTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, entityCamel, folder, modulePascal } = names;
  const sig = opts.userOwned ? "userId: string" : "";
  const call = opts.userOwned ? "userId, " : "";
  const getAll = opts.userOwned ? "userId" : "";

  return `import { Remove${entity}Command } from "hono-apps/modules/${folder}/internal/core/commands/remove-${entityKebab}/remove-${entityKebab}.ch";
import type { I${modulePascal}Repository } from "hono-apps/modules/${folder}/internal/core/repos/${folder}.repo";

export class Reset${modulePascal}Command {
  constructor(private deps: { repo: I${modulePascal}Repository }) {}

  /** Mutates the whole list, so it composes the single-entity command. */
  async execute(${sig}): Promise<void> {
    const items = await this.deps.repo.get_all(${getAll});
    const remove = new Remove${entity}Command({ repo: this.deps.repo });

    await Promise.all(
      items.map((${entityCamel}) => remove.execute(${call}${entityCamel}.snapshot.id)),
    );
  }
}
`;
}

function itemShape(): string {
  return `z.object({
    id: z.string(),
    name: z.string(),
    currency: z.enum(currencies),
    value: z.number().describe("in eur"),
    quantity: z.number(),
    created_at: z.string().datetime(),
    last_update: z.string().datetime(),
  })`;
}

export function getByIdSchemaTemplate(names: DerivedNames): string {
  const { entity } = names;
  return `import { currencies } from "px-const";
import { z } from "zod";

export const get${entity}ByIdOutputSchema = ${itemShape()};

export type Get${entity}ByIdOutput = z.infer<
  typeof get${entity}ByIdOutputSchema
>;
`;
}

export function listSchemaTemplate(names: DerivedNames): string {
  const { modulePascal } = names;
  return `import { currencies } from "px-const";
import { z } from "zod";

export const get${modulePascal}OutputSchema = z.array(${itemShape()});

export type Get${modulePascal}Output = z.infer<
  typeof get${modulePascal}OutputSchema
>;
`;
}

export function getByIdQueryTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, entityCamel, folder, modulePascal } = names;
  const sig = opts.userOwned ? "userId: string, id: string" : "id: string";
  const call = opts.userOwned ? "userId, " : "";

  return `import { NotFoundError } from "be-utils/LambdaErrors";
import type { Get${entity}ByIdOutput } from "hono-apps/modules/${folder}/internal/core/queries/get-${entityKebab}-by-id/get-${entityKebab}-by-id.schema";
import type { I${modulePascal}Repository } from "hono-apps/modules/${folder}/internal/core/repos/${folder}.repo";

export class Get${entity}ByIdQueryHandler {
  constructor(
    private readonly deps: { repo: Pick<I${modulePascal}Repository, "find"> },
  ) {}

  async handle(${sig}): Promise<Get${entity}ByIdOutput> {
    const ${entityCamel} = await this.deps.repo.find(${call}id);

    if (${entityCamel} == null || ${entityCamel}.snapshot.deleted)
      throw new NotFoundError(\`${entity} not found: \${id}\`);

    const state = ${entityCamel}.snapshot;

    return {
      id: state.id,
      name: state.name,
      currency: state.value.currency,
      value: state.value.value,
      quantity: state.quantity,
      created_at: state.created_at,
      last_update: state.last_update,
    };
  }
}
`;
}

export function listQueryTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entityCamel, folder, modulePascal } = names;
  const sig = opts.userOwned ? "userId: string" : "";
  const call = opts.userOwned ? "userId" : "";

  return `import type { Get${modulePascal}Output } from "hono-apps/modules/${folder}/internal/core/queries/get-${folder}/get-${folder}.schema";
import type { I${modulePascal}Repository } from "hono-apps/modules/${folder}/internal/core/repos/${folder}.repo";

export class Get${modulePascal}QueryHandler {
  constructor(
    private readonly deps: { repo: Pick<I${modulePascal}Repository, "get_all"> },
  ) {}

  async handle(${sig}): Promise<Get${modulePascal}Output> {
    const items = await this.deps.repo.get_all(${call});

    return items.map((${entityCamel}) => {
      const state = ${entityCamel}.snapshot;

      return {
        id: state.id,
        name: state.name,
        currency: state.value.currency,
        value: state.value.value,
        quantity: state.quantity,
        created_at: state.created_at,
        last_update: state.last_update,
      };
    });
  }
}
`;
}

export function moduleInterfaceTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, folder, modulePascal } = names;
  const owner = opts.userOwned ? "userId: string, " : "";
  const ownerOnly = opts.userOwned ? "userId: string" : "";

  return `import type {
  Add${entity}Input,
  Edit${entity}Input,
} from "hono-apps/modules/${folder}/internal/core/commands/${entityKebab}-commands.schema";
import type { ${entity} } from "hono-apps/modules/${folder}/internal/core/domain/${entityKebab}.entity";

/** The ${folder} module's public surface. */
export interface ${modulePascal}Module {
  /** Live rows only — tombstoned ones never leave the module. */
  list${modulePascal}(${ownerOnly}): Promise<${entity}[]>;
  find${entity}(${owner}id: string): Promise<${entity} | undefined>;
  add${entity}(${owner}input: Add${entity}Input): Promise<void>;
  edit${entity}(${owner}input: Edit${entity}Input): Promise<void>;
  remove${entity}(${owner}id: string): Promise<void>;
  reset${modulePascal}(${ownerOnly}): Promise<void>;
}
`;
}

export function moduleImplTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, folder, modulePascal } = names;
  const args = opts.userOwned ? "(userId, input)" : "(input)";
  const idArgs = opts.userOwned ? "(userId, id)" : "(id)";
  const bare = opts.userOwned ? "(userId)" : "()";
  const pass = opts.userOwned ? "userId, " : "";
  const passOnly = opts.userOwned ? "userId" : "";

  return `import type { Db } from "hono-apps/apps/_shared/di/db";
import { Add${entity}Command } from "hono-apps/modules/${folder}/internal/core/commands/add-${entityKebab}/add-${entityKebab}.ch";
import { Edit${entity}Command } from "hono-apps/modules/${folder}/internal/core/commands/edit-${entityKebab}/edit-${entityKebab}.ch";
import { Remove${entity}Command } from "hono-apps/modules/${folder}/internal/core/commands/remove-${entityKebab}/remove-${entityKebab}.ch";
import { Reset${modulePascal}Command } from "hono-apps/modules/${folder}/internal/core/commands/reset-${folder}/reset-${folder}.ch";
import type { ${modulePascal}Module } from "hono-apps/modules/${folder}/internal/${folder}.module";
import { ${modulePascal}Repository } from "hono-apps/modules/${folder}/internal/implementations/${folder}.dynamoRepo";

export function create${modulePascal}Module(deps: { db: Db }): ${modulePascal}Module {
  const repo = new ${modulePascal}Repository({ db: deps.db });

  return {
    list${modulePascal}: ${bare} => repo.get_all(${passOnly}),
    find${entity}: ${idArgs} => repo.find(${pass}id),

    add${entity}: ${args} =>
      new Add${entity}Command({ repo }).execute(${pass}input),

    edit${entity}: ${args} =>
      new Edit${entity}Command({ repo }).execute(${pass}input),

    remove${entity}: ${idArgs} =>
      new Remove${entity}Command({ repo }).execute(${pass}id),

    reset${modulePascal}: ${bare} =>
      new Reset${modulePascal}Command({ repo }).execute(${passOnly}),
  };
}
`;
}

export function indexTemplate(names: DerivedNames): string {
  const { entity, entityKebab, folder, modulePascal, moduleCamel } = names;

  return `export type { ${modulePascal}Module } from "hono-apps/modules/${folder}/internal/${folder}.module";
export {
  add${entity}CommandSchema,
  ${moduleCamel}CommandsSchema,
} from "hono-apps/modules/${folder}/internal/core/commands/${entityKebab}-commands.schema";
export { ${entity} } from "hono-apps/modules/${folder}/internal/core/domain/${entityKebab}.entity";
`;
}

export function tableTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, modulePascal, moduleCamel, tableEnv } = names;
  const keyField = opts.userOwned ? "  userSub: string;\n" : "";
  const keys = opts.userOwned
    ? '  pk: "userSub",\n  sk: "id",'
    : '  pk: "id",';

  return `import { dynamoTable } from "aws-utils/base/dynamo-table";
import type { Currency } from "px-const";

export type ${entity}Row = {
${keyField}  id: string;
  name: string;
  currency: Currency;
  value: number;
  quantity: number;
  created_at: string;
  last_update: string;
  deleted: boolean;
};

/** Table id and key schema per infra/stacks/frozen/tables.ts \`${modulePascal}Stack\`. */
export const ${moduleCamel}Table = dynamoTable<${entity}Row>()("${tableEnv}", {
${keys}
});
`;
}

export function dynamoRepoTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, entityCamel, folder, modulePascal, moduleCamel } =
    names;

  const getAllSig = opts.userOwned
    ? "userId: string, includeDeleted = false"
    : "includeDeleted = false";
  const findSig = opts.userOwned
    ? "userId: string,\n    id: string,\n    includeDeleted = false,"
    : "id: string,\n    includeDeleted = false,";
  const saveSig = opts.userOwned
    ? `userId: string,\n    ${entityCamel}: ${entity},`
    : `${entityCamel}: ${entity},`;

  // Without a partition key to filter on there is no query, so the keyless
  // read is a scan — `.ascending()` only exists after a `.where()`.
  const listTail = opts.userOwned
    ? `\n      .where(eq(${moduleCamel}Table.userSub, userId))\n      .ascending()`
    : "\n      .scan()";
  const getKey = opts.userOwned ? "{ userSub: userId, id }" : "{ id }";
  const toRowArgs = opts.userOwned
    ? `${entityCamel}, userId`
    : entityCamel;
  const eqImport = opts.userOwned
    ? 'import { eq } from "aws-utils/base/query-conditions";\n'
    : "";

  return `${eqImport}import type { Db } from "hono-apps/apps/_shared/di/db";
import type { ${entity} } from "hono-apps/modules/${folder}/internal/core/domain/${entityKebab}.entity";
import type { I${modulePascal}Repository } from "hono-apps/modules/${folder}/internal/core/repos/${folder}.repo";
import { ${modulePascal}Serializer } from "hono-apps/modules/${folder}/internal/implementations/${folder}.serializer";
import {
  type ${entity}Row,
  ${moduleCamel}Table,
} from "hono-apps/modules/${folder}/internal/implementations/${folder}.table";

/** The only file that knows how ${folder} are stored. */
export class ${modulePascal}Repository implements I${modulePascal}Repository {
  constructor(private readonly deps: { db: Db }) {}

  private get table() {
    return this.deps.db.tableName(${moduleCamel}Table);
  }

  async get_all(${getAllSig}): Promise<${entity}[]> {
    const rows = await this.deps.db
      .select()
      .from(${moduleCamel}Table)${listTail};

    return rows
      .map((row) => ${modulePascal}Serializer.fromRow(row))
      .filter((${entityCamel}) => includeDeleted || !${entityCamel}.snapshot.deleted);
  }

  async find(
    ${findSig}
  ): Promise<${entity} | undefined> {
    const result = await this.deps.db.raw.get({
      TableName: this.table,
      Key: ${getKey},
    });

    const row = result.Item as ${entity}Row | undefined;
    if (row == null) return undefined;

    const ${entityCamel} = ${modulePascal}Serializer.fromRow(row);
    return includeDeleted || !${entityCamel}.snapshot.deleted
      ? ${entityCamel}
      : undefined;
  }

  async save(
    ${saveSig}
  ): Promise<${entity}> {
    ${entityCamel}.touch(new Date().toISOString());
    const row = ${modulePascal}Serializer.toRow(${toRowArgs});

    await this.deps.db.raw.put({
      TableName: this.table,
      Item: row,
      ReturnValues: "NONE",
    });

    return ${modulePascal}Serializer.fromRow(row);
  }
}
`;
}

export function entityTestTemplate(names: DerivedNames): string {
  const { entity, entityKebab, entityCamel, folder, idPrefix } = names;

  return `import { describe, expect, it } from "vitest";
import { ${entity} } from "hono-apps/modules/${folder}/internal/core/domain/${entityKebab}.entity";

describe("${entity}", () => {
  const build = () =>
    ${entity}.create({
      name: "test",
      value: 100,
      currency: "EUR",
      quantity: 2,
      now: "2026-01-01T00:00:00.000Z",
    });

  it("starts live, with a prefixed id and equal timestamps", () => {
    const ${entityCamel} = build();
    const state = ${entityCamel}.snapshot;

    expect(state.id.startsWith("${idPrefix}_")).toBe(true);
    expect(state.deleted).toBe(false);
    expect(state.created_at).toBe("2026-01-01T00:00:00.000Z");
    expect(state.last_update).toBe(state.created_at);
  });

  it("applies an edit and leaves absent fields untouched", () => {
    const ${entityCamel} = build();
    ${entityCamel}.edit({ name: "renamed" });

    expect(${entityCamel}.snapshot.name).toBe("renamed");
    expect(${entityCamel}.snapshot.quantity).toBe(2);
  });

  it("moves last_update but not created_at on touch", () => {
    const ${entityCamel} = build();
    ${entityCamel}.touch("2026-02-02T00:00:00.000Z");

    expect(${entityCamel}.snapshot.last_update).toBe("2026-02-02T00:00:00.000Z");
    expect(${entityCamel}.snapshot.created_at).toBe("2026-01-01T00:00:00.000Z");
  });

  it("tombstones on delete", () => {
    const ${entityCamel} = build();
    ${entityCamel}.delete();

    expect(${entityCamel}.snapshot.deleted).toBe(true);
  });
});
`;
}

export function serializerTestTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityCamel, folder, idPrefix, modulePascal } = names;
  const keyField = opts.userOwned ? '    userSub: "user-1",\n' : "";
  const keyArg = opts.userOwned ? ', "user-1"' : "";

  return `import { describe, expect, it } from "vitest";
import { ${modulePascal}Serializer } from "hono-apps/modules/${folder}/internal/implementations/${folder}.serializer";
import type { ${entity}Row } from "hono-apps/modules/${folder}/internal/implementations/${folder}.table";

describe("${modulePascal}Serializer", () => {
  const row: ${entity}Row = {
${keyField}    id: "${idPrefix}_1",
    name: "test",
    currency: "EUR",
    value: 100,
    quantity: 2,
    created_at: "2026-01-01T00:00:00.000Z",
    last_update: "2026-01-01T00:00:00.000Z",
    deleted: false,
  };

  it("round-trips a Row unchanged", () => {
    const ${entityCamel} = ${modulePascal}Serializer.fromRow(row);
    expect(${modulePascal}Serializer.toRow(${entityCamel}${keyArg})).toEqual(row);
  });

  it("carries the tombstone flag through both directions", () => {
    const ${entityCamel} = ${modulePascal}Serializer.fromRow({ ...row, deleted: true });

    expect(${entityCamel}.snapshot.deleted).toBe(true);
    expect(${modulePascal}Serializer.toRow(${entityCamel}${keyArg}).deleted).toBe(true);
  });
});
`;
}

export function routesTemplate(
  names: DerivedNames,
  opts: { userOwned: boolean },
): string {
  const { entity, entityKebab, entityCamel, folder, modulePascal, moduleCamel } =
    names;
  const userLine = opts.userOwned
    ? '\n    const userId = c.get("userId");'
    : "";
  const pass = opts.userOwned ? "userId, " : "";
  const passOnly = opts.userOwned ? "userId" : "";
  const token = `module_${folder.replace(/-/g, "_")}`;
  const findArgs = opts.userOwned ? 'c.get("userId"), id' : "id";
  const listArgs = opts.userOwned ? 'c.get("userId")' : "";

  return `import { zValidator } from "@hono/zod-validator";
import { requestContext } from "be-utils/hono-kernel/middlewares/request-context.middleware";
import { validateResponse } from "be-utils/hono-kernel/response";
import { InternalError, NotFoundError } from "be-utils/LambdaErrors";
import { Hono } from "hono";
import { registryMiddleware } from "hono-apps/apps/_shared/middlewares/registry.middleware";
import { ${moduleCamel}CommandsSchema } from "hono-apps/modules/${folder}";
import { get${entity}ByIdOutputSchema } from "hono-apps/modules/${folder}/internal/core/queries/get-${entityKebab}-by-id/get-${entityKebab}-by-id.schema";
import { get${modulePascal}OutputSchema } from "hono-apps/modules/${folder}/internal/core/queries/get-${folder}/get-${folder}.schema";
import type { ${entity} } from "hono-apps/modules/${folder}";

function to${entity}View(${entityCamel}: ${entity}) {
  const state = ${entityCamel}.snapshot;

  return {
    id: state.id,
    name: state.name,
    currency: state.value.currency,
    value: state.value.value,
    quantity: state.quantity,
    created_at: state.created_at,
    last_update: state.last_update,
  };
}

export const ${moduleCamel}Routes = new Hono();

${moduleCamel}Routes.use(requestContext());
${moduleCamel}Routes.use(registryMiddleware());

${moduleCamel}Routes.post(
  "/${folder}/commands",
  zValidator("json", ${moduleCamel}CommandsSchema),
  async (c) => {
    const body = c.req.valid("json");${userLine}
    const ${moduleCamel} = c.get("registry").get("${token}");

    switch (body.command) {
      case "add-${entityKebab}":
        await ${moduleCamel}.add${entity}(${pass}body.data);
        break;
      case "edit-${entityKebab}":
        await ${moduleCamel}.edit${entity}(${pass}body.data);
        break;
      case "remove-${entityKebab}":
        await ${moduleCamel}.remove${entity}(${pass}body.data.id);
        break;
      case "reset-${folder}":
        await ${moduleCamel}.reset${modulePascal}(${passOnly});
        break;
      default: {
        // Fails the build when a command joins the union without a case here.
        const _exhaustive: never = body;
        throw new InternalError(
          \`${folder} commands: unhandled \${JSON.stringify(_exhaustive)}\`,
        );
      }
    }

    return c.json({ message: \`command \${body.command} executed correctly\` });
  },
);

${moduleCamel}Routes.get("/${folder}", async (c) => {
  const items = await c.get("registry").get("${token}").list${modulePascal}(${listArgs});
  const result = items.map(to${entity}View);

  return c.json(
    validateResponse(get${modulePascal}OutputSchema, result, c.get("isPatrol")),
  );
});

${moduleCamel}Routes.get("/${folder}/:id", async (c) => {
  const id = c.req.param("id");
  const ${entityCamel} = await c
    .get("registry")
    .get("${token}")
    .find${entity}(${findArgs});

  if (${entityCamel} == null) throw new NotFoundError(\`${entity} not found: \${id}\`);

  return c.json(
    validateResponse(
      get${entity}ByIdOutputSchema,
      to${entity}View(${entityCamel}),
      c.get("isPatrol"),
    ),
  );
});
`;
}
