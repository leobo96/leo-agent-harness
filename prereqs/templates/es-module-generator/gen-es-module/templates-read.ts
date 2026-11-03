import type { EsNames } from "./es-names";

export function readModelTemplate(names: EsNames): string {
  const { entity, agType, code } = names;
  return `import type { PricePoint } from "@plannix/es-core";
import type { Currency } from "px-const";

export type ${entity}Status = "active" | "removed";

export interface ${entity}ReadModel {
  /** Aggregate id, \`${code}_<uuid>\` */
  id: string;
  userId: string;
  subdomain: "${agType}";

  name: string;
  notes: string;
  /** in \`currency\` */
  value: number;
  currency: Currency;

  status: ${entity}Status;
  declaredAt: string;
  updatedAt: string;
  aggregateVersion: number;

  pricePoints: PricePoint[];
}
`;
}

export function engineTemplate(names: EsNames): string {
  const { entity, name } = names;
  return `import type { PricePoint } from "@plannix/es-core";
import type { Currency } from "px-const";

/** Pure derivations over a ${name.replace(/-/g, " ")}, shared by everything that projects one. */
export class ${entity}Engine {
  static pricePoint(input: {
    assetId: string;
    value: number;
    currency: Currency;
    at: Date;
  }): PricePoint {
    return {
      timestamp: input.at,
      value: input.value,
      currency: input.currency,
      xRate: 1,
      assetId: input.assetId,
      source: "event",
    };
  }
}
`;
}

export function projectorTemplate(names: EsNames): string {
  const { entity, name, agType, plural } = names;
  return `import { Projector } from "@plannix/es-core";
import { ${entity}Engine } from "../../modules/${plural}/internal/core/engine/${name}.engine";
import type { ${entity}Event } from "../../modules/${plural}/internal/core/events/${name}.events";
import type { ${entity}ReadModel } from "./repos/${name}.read-model";

/** Value changes append a price point, so the read model carries the value's history. */
export class ${entity}Projector extends Projector<${entity}Event, ${entity}ReadModel> {
  apply(event: ${entity}Event, current: ${entity}ReadModel | null): ${entity}ReadModel {
    if (current && event.aggregateSequence <= current.aggregateVersion) {
      return current;
    }
    if (current && event.aggregateSequence !== current.aggregateVersion + 1) {
      throw new Error(
        "[${name}] " + event.aggregateId + ": expected sequence " +
          (current.aggregateVersion + 1) + ", got " + event.aggregateSequence,
      );
    }

    if (event._type === "${entity}Declared") {
      const { payload } = event;
      return {
        id: event.aggregateId,
        userId: event.userId,
        subdomain: "${agType}",
        name: payload.name,
        notes: payload.notes,
        value: payload.value,
        currency: payload.currency,
        status: "active",
        declaredAt: payload.declaredAt,
        updatedAt: event.occurredAt.toISOString(),
        aggregateVersion: event.aggregateSequence,
        pricePoints: [
          ${entity}Engine.pricePoint({
            assetId: event.aggregateId,
            value: payload.value,
            currency: payload.currency,
            at: new Date(payload.declaredAt),
          }),
        ],
      };
    }

    if (!current) {
      throw new Error(
        "[${name}] " + event._type + " applied to an uninitialised aggregate",
      );
    }

    const touched = {
      ...current,
      updatedAt: event.occurredAt.toISOString(),
      aggregateVersion: event.aggregateSequence,
    };

    if (event._type === "${entity}ValueUpdated") {
      const { payload } = event;
      return {
        ...touched,
        value: payload.value,
        currency: payload.currency,
        pricePoints: [
          ...current.pricePoints,
          ${entity}Engine.pricePoint({
            assetId: event.aggregateId,
            value: payload.value,
            currency: payload.currency,
            at: new Date(payload.observedAt),
          }),
        ],
      };
    }

    if (event._type === "${entity}DetailsEdited") {
      const { payload } = event;
      return {
        ...touched,
        ...(payload.name !== undefined && { name: payload.name }),
        ...(payload.notes !== undefined && { notes: payload.notes }),
      };
    }

    if (event._type === "${entity}Removed") {
      return { ...touched, status: "removed" };
    }

    const unhandled: never = event;
    throw new Error("[${name}] unhandled event " + JSON.stringify(unhandled));
  }
}
`;
}

export function projectionRepoTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  const repo = `${pluralPascal}ProjectionDynamoRepository`;
  const port = `I${pluralPascal}ProjectionRepository`;
  return `import type { ${port} } from "../repos/${plural}-projection.repo";
import type { ProjectionListOptions } from "../../../_shared/projection-list-options";
import type { WealthReadDb } from "../../../_shared/wealth-db";
import type { ${entity}ReadModel } from "../repos/${name}.read-model";

type ${repo}Deps = {
  readDb: WealthReadDb<${entity}ReadModel>;
};

export class ${repo} implements ${port} {
  constructor(private readonly deps: ${repo}Deps) {}

  async findById(_userId: string, id: string): Promise<${entity}ReadModel | undefined> {
    return this.deps.readDb[id];
  }

  async listByUser(
    userId: string,
    { includeDeleted = false }: ProjectionListOptions = {},
  ): Promise<${entity}ReadModel[]> {
    return Object.values(this.deps.readDb).filter(
      (readModel) =>
        readModel.userId === userId &&
        (includeDeleted || readModel.status !== "removed"),
    );
  }

  async save(readModel: ${entity}ReadModel): Promise<void> {
    this.deps.readDb[readModel.id] = readModel;
  }
}
`;
}

export function sideEffectTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import { applyCommittedEvent } from "../../_shared/apply-committed-event";
import type { ${entity}Event } from "../../modules/${plural}/internal/core/events/${name}.events";
import type { I${pluralPascal}ProjectionRepository } from "./repos/${plural}-projection.repo";
import { ${entity}Projector } from "./${name}.projector";

const projector = new ${entity}Projector();

/** Brings a read model up to a committed event; replaying one it already holds is a no-op. */
export async function handle${entity}Event(
  event: ${entity}Event,
  deps: { projections: I${pluralPascal}ProjectionRepository },
): Promise<void> {
  await applyCommittedEvent(projector, deps.projections, event);
}
`;
}

export function getByIdSchemaTemplate(names: EsNames): string {
  const { entity, entityCamel, name, plural } = names;
  return `import { z } from "zod";
import { ${entityCamel}Schema } from "../../../../modules/${plural}/internal/core/schemas/${name}.schema";

export const get${entity}ByIdOutputSchema = ${entityCamel}Schema.extend({
  id: z.string(),
  declared_at: z.string(),
  updated_at: z.string(),
});

export type Get${entity}ByIdOutput = z.infer<typeof get${entity}ByIdOutputSchema>;
`;
}

export function getByIdQueryTemplate(names: EsNames): string {
  const { entity, name, plural } = names;
  return `import { DomainError } from "../../../../_shared/domain-error";
import type { ${entity}ReadModel } from "../../repos/${name}.read-model";
import type { IReadRepo } from "../../../../_shared/read.repo";
import type { Get${entity}ByIdOutput } from "./get-${name}-by-id.schema";

export function to${entity}Output(readModel: ${entity}ReadModel): Get${entity}ByIdOutput {
  return {
    id: readModel.id,
    name: readModel.name,
    notes: readModel.notes,
    value: readModel.value,
    currency: readModel.currency,
    declared_at: readModel.declaredAt,
    updated_at: readModel.updatedAt,
  };
}

export class Get${entity}ByIdQueryHandler {
  constructor(
    private readonly deps: {
      readRepo: IReadRepo<${entity}ReadModel>;
    },
  ) {}

  async handle(userId: string, id: string): Promise<Get${entity}ByIdOutput> {
    const readModel = await this.deps.readRepo.findById(userId, id);
    if (
      readModel == null ||
      readModel.userId !== userId ||
      readModel.status === "removed"
    ) {
      throw new DomainError("${entity} not found", "NOT_FOUND");
    }
    return to${entity}Output(readModel);
  }
}
`;
}

export function listSchemaTemplate(names: EsNames): string {
  const { entity, pluralPascal, name } = names;
  return `import { z } from "zod";
import { get${entity}ByIdOutputSchema } from "../get-${name}-by-id/get-${name}-by-id.schema";

export const get${pluralPascal}OutputSchema = z.array(get${entity}ByIdOutputSchema);

export type Get${pluralPascal}Output = z.infer<typeof get${pluralPascal}OutputSchema>;
`;
}

export function listQueryTemplate(names: EsNames): string {
  const { entity, pluralPascal, name, plural } = names;
  return `import type { ${entity}ReadModel } from "../../repos/${name}.read-model";
import type { IReadRepo } from "../../../../_shared/read.repo";
import { to${entity}Output } from "../get-${name}-by-id/get-${name}-by-id.qh";
import type { Get${pluralPascal}Output } from "./get-${plural}.schema";

export class Get${pluralPascal}QueryHandler {
  constructor(
    private readonly deps: {
      readRepo: IReadRepo<${entity}ReadModel>;
    },
  ) {}

  async handle(userId: string): Promise<Get${pluralPascal}Output> {
    const readModels = await this.deps.readRepo.listByUser(userId);
    return readModels
      .map(to${entity}Output);
  }
}
`;
}
