import type { EsNames } from "./es-names";

export function eventsTemplate(names: EsNames): string {
  const { entity, entityCamel, agType, name } = names;
  return `import { type CommandContext, createDomainEvent } from "@plannix/es-core";
import type { Currency } from "px-const";
import type { WealthEvent } from "../../../../../_shared/wealth-event";
import { ${entityCamel}Upcaster } from "./${name}.upcaster";

export interface ${entity}DeclaredPayload {
  name: string;
  notes: string;
  /** in \`currency\` */
  value: number;
  currency: Currency;
  declaredAt: string;
}

export interface ${entity}ValueUpdatedPayload {
  /** in \`currency\` */
  value: number;
  currency: Currency;
  observedAt: string;
}

export interface ${entity}DetailsEditedPayload {
  name?: string;
  notes?: string;
}

export interface ${entity}RemovedPayload {
  removedAt: string;
}

export type ${entity}Declared = WealthEvent<"${entity}Declared", ${entity}DeclaredPayload>;
export type ${entity}ValueUpdated = WealthEvent<"${entity}ValueUpdated", ${entity}ValueUpdatedPayload>;
export type ${entity}DetailsEdited = WealthEvent<"${entity}DetailsEdited", ${entity}DetailsEditedPayload>;
export type ${entity}Removed = WealthEvent<"${entity}Removed", ${entity}RemovedPayload>;

export type ${entity}Event =
  | ${entity}Declared
  | ${entity}ValueUpdated
  | ${entity}DetailsEdited
  | ${entity}Removed;

export type ${entity}EventName = ${entity}Event["_type"];

const ${entityCamel}EventNames: Record<${entity}EventName, true> = {
  ${entity}Declared: true,
  ${entity}ValueUpdated: true,
  ${entity}DetailsEdited: true,
  ${entity}Removed: true,
};

/** The event store is shared by every wealth subdomain; this keeps a read to this one's streams. */
export function is${entity}Event(
  event: WealthEvent<string, unknown>,
): event is ${entity}Event {
  return (
    event.aggregateType === "${agType}" &&
    Object.hasOwn(${entityCamel}EventNames, event._type)
  );
}

type ${entity}EventPayloadMap = {
  ${entity}Declared: ${entity}DeclaredPayload;
  ${entity}ValueUpdated: ${entity}ValueUpdatedPayload;
  ${entity}DetailsEdited: ${entity}DetailsEditedPayload;
  ${entity}Removed: ${entity}RemovedPayload;
};

export function create${entity}Event<Name extends ${entity}EventName>(
  name: Name,
  aggregateId: string,
  context: CommandContext,
  payload: ${entity}EventPayloadMap[Name],
  metadata?: Record<string, unknown>,
): WealthEvent<Name, ${entity}EventPayloadMap[Name]> {
  return createDomainEvent({
    _type: name,
    _version: ${entityCamel}Upcaster.currentVersion(name),
    aggregateId,
    aggregateType: "${agType}",
    payload,
    context,
    ...(metadata != null && { metadata }),
  });
}
`;
}

export function upcastersTemplate(names: EsNames): string {
  const { entity, entityCamel, name } = names;
  return `import { EventUpcaster } from "@plannix/es-core";
import type { ${entity}Event } from "./${name}.events";

/** Payload migrations. Handed to the store and the subdomain registry; never called by hand. */
export const ${entityCamel}Upcaster = new EventUpcaster<${entity}Event>();
`;
}

export function aggregateTemplate(names: EsNames): string {
  const { entity, name, code } = names;
  return `import { Aggregate } from "@plannix/ddd-core";
import type { CommandContext } from "@plannix/es-core";
import { Money } from "@plannix/wealth-domain";
import type { Currency } from "px-const";
import { DomainError } from "../../../../../_shared/domain-error";
import {
  create${entity}Event,
  type ${entity}DeclaredPayload,
  type ${entity}DetailsEditedPayload,
  type ${entity}Event,
} from "../events/${name}.events";

export type ${entity}Declaration = Omit<${entity}DeclaredPayload, "declaredAt">;

export interface ${entity}Changes {
  value?: number;
  currency?: Currency;
  name?: string;
  notes?: string;
}

export type ${entity}State = {
  id: string;
  ownerId: string;
  name: string;
  notes: string;
  value: Money;
  declaredAt: string;
  deleted: boolean;
};

/** The rules every declared or edited ${name.replace(/-/g, " ")} must satisfy, whoever calls the aggregate. */
function ensureValid(fields: { name: string; value: number }): void {
  if (fields.name.trim() === "") {
    throw new DomainError("${entity} needs a name", "GUARD_FAILED");
  }
  if (!(Number.isFinite(fields.value) && fields.value >= 0)) {
    throw new DomainError("${entity} needs a value of 0 or more", "GUARD_FAILED");
  }
}

/** Mutators change state and collect events; the repository rebuilds state from a stream. */
export class ${entity} extends Aggregate<string> {
  static readonly CODE = "${code}";

  #state: ${entity}State;
  #pendingEvents: ${entity}Event[] = [];

  constructor(state: ${entity}State) {
    super(state.id);
    this.#state = state;
  }

  /** A brand-new ${name.replace(/-/g, " ")}; the caller appends the drained events. */
  static create(
    context: CommandContext,
    declaration: ${entity}Declaration,
  ): ${entity} {
    ensureValid(declaration);
    const declaredAt = context.now.toISOString();
    const aggregate = new ${entity}({
      // From the context, so a retried declaration re-derives the id its first attempt stored.
      id: ${entity}.CODE + "_" + context.nextEventId(),
      ownerId: context.userId,
      name: declaration.name,
      notes: declaration.notes,
      value: new Money(declaration.value, declaration.currency),
      declaredAt,
      deleted: false,
    });
    aggregate.emit(
      create${entity}Event("${entity}Declared", aggregate.id, context, {
        ...declaration,
        declaredAt,
      }),
    );
    return aggregate;
  }

  get snapshot(): ${entity}State {
    return { ...this.#state };
  }

  pendingEvents(): readonly ${entity}Event[] {
    return [...this.#pendingEvents];
  }

  drainEvents(): ${entity}Event[] {
    const events = this.#pendingEvents;
    this.#pendingEvents = [];
    return events;
  }

  edit(context: CommandContext, changes: ${entity}Changes): void {
    this.ensureEditable();
    ensureValid({
      name: changes.name ?? this.#state.name,
      value: changes.value ?? this.#state.value.amount,
    });

    const value = new Money(
      changes.value ?? this.#state.value.amount,
      changes.currency ?? this.#state.value.currency,
    );
    if (!value.equals(this.#state.value)) {
      this.update({ value });
      this.emit(
        create${entity}Event("${entity}ValueUpdated", this.id, context, {
          value: value.amount,
          currency: value.currency,
          observedAt: context.now.toISOString(),
        }),
      );
    }

    const details = this.changedDetails(changes);
    if (Object.keys(details).length > 0) {
      this.update(details);
      this.emit(
        create${entity}Event("${entity}DetailsEdited", this.id, context, details),
      );
    }
  }

  /** A second delete is a no-op, so a client retrying after a timeout gets success. */
  markDeleted(context: CommandContext): void {
    if (this.#state.deleted) return;
    this.update({ deleted: true });
    this.emit(
      create${entity}Event("${entity}Removed", this.id, context, {
        removedAt: context.now.toISOString(),
      }),
    );
  }

  private emit(event: ${entity}Event): void {
    this.#pendingEvents.push(event);
  }

  private update(fields: Partial<${entity}State>): void {
    this.#state = { ...this.#state, ...fields };
  }

  private changedDetails(changes: ${entity}Changes): ${entity}DetailsEditedPayload {
    return {
      ...(changes.name !== undefined &&
        changes.name !== this.#state.name && { name: changes.name }),
      ...(changes.notes !== undefined &&
        changes.notes !== this.#state.notes && { notes: changes.notes }),
    };
  }

  private ensureEditable(): void {
    if (this.#state.deleted) {
      throw new DomainError("${entity} not found", "NOT_FOUND");
    }
  }
}
`;
}

export function repoInterfaceTemplate(names: EsNames): string {
  const { entity, pluralPascal, name } = names;
  return `import type { CommandContext } from "@plannix/es-core";
import type { ${entity} } from "../domain/${name}.aggregate";

export interface I${pluralPascal}Repository {
  /** Missing and foreign aggregates both come back undefined, so existence never leaks. */
  findById(
    id: string,
    context: CommandContext,
  ): Promise<${entity} | undefined>;
  /** The caller's live aggregates; removed ones are left out. */
  listByUser(context: CommandContext): Promise<${entity}[]>;
  save(aggregate: ${entity}, context: CommandContext): Promise<void>;
}
`;
}

export function projectionRepoInterfaceTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import type { ${entity}ReadModel } from "./${name}.read-model";
import type { IReadRepo } from "../../../_shared/read.repo";

/** Read models for queries, and the write the projection side effect lands them with. */
export interface I${pluralPascal}ProjectionRepository extends IReadRepo<${entity}ReadModel> {
  save(readModel: ${entity}ReadModel): Promise<void>;
}
`;
}

export function eventStoreRepoTemplate(names: EsNames): string {
  const { entity, pluralPascal, plural, name, agType } = names;
  const store = `${entity}Store`;
  const repo = `${pluralPascal}EventStoreRepository`;
  return `import {
  type CommandContext,
  IdempotentReplayError,
  type IEventStore,
} from "@plannix/es-core";
import { Money } from "@plannix/wealth-domain";
import {
  ${entity},
  type ${entity}State,
} from "../core/domain/${name}.aggregate";
import {
  is${entity}Event,
  type ${entity}Event,
} from "../core/events/${name}.events";
import type { I${pluralPascal}Repository } from "../core/repos/${plural}.repo";
import type { WealthEvent } from "../../../../_shared/wealth-event";

/** Shared by every wealth subdomain, so what it returns is narrowed before use. */
export type ${store} = IEventStore<WealthEvent<string, unknown>>;

type ${repo}Deps = { store: ${store} };

export class ${repo} implements I${pluralPascal}Repository {
  /** The stream each loaded aggregate was rebuilt from: its length is the expected version on save. */
  readonly #histories = new WeakMap<${entity}, ${entity}Event[]>();

  constructor(private readonly deps: ${repo}Deps) {}

  async findById(
    id: string,
    context: CommandContext,
  ): Promise<${entity} | undefined> {
    const stream = await this.deps.store.loadEvents(id);
    const history = stream.filter(is${entity}Event);
    const state = history.length === stream.length ? ${repo}.replay(history) : null;
    if (state == null || state.ownerId !== context.userId) {
      return undefined;
    }
    const aggregate = new ${entity}(state);
    this.#histories.set(aggregate, history);
    return aggregate;
  }

  async listByUser(context: CommandContext): Promise<${entity}[]> {
    const streams = (await this.deps.store.loadEventsByUserId(context.userId, "${agType}"))
      .filter(is${entity}Event)
      .reduce(
        (acc, event) =>
          acc.set(event.aggregateId, [...(acc.get(event.aggregateId) ?? []), event]),
        new Map<string, ${entity}Event[]>(),
      );
    return [...streams.values()].flatMap((history) => {
      const state = ${repo}.replay(history);
      if (state == null || state.deleted) return [];
      const aggregate = new ${entity}(state);
      this.#histories.set(aggregate, history);
      return [aggregate];
    });
  }

  /** A key replayed on the same aggregate is a success; spent on another, it is a conflict. */
  async save(aggregate: ${entity}, context: CommandContext): Promise<void> {
    const history = this.#histories.get(aggregate) ?? [];
    const events = aggregate.drainEvents();
    if (events.length === 0) return;
    try {
      const committed = await this.deps.store.appendEvents(
        aggregate.id,
        events,
        history.length,
        { idempotencyKey: context.idempotencyKey },
      );
      this.#histories.set(aggregate, [...history, ...committed.filter(is${entity}Event)]);
    } catch (err) {
      const sameRequest =
        err instanceof IdempotentReplayError && err.aggregateId === aggregate.id;
      if (!sameRequest) throw err;
    }
  }

  /** Must agree with what the aggregate's mutators produce; the repository tests pin the two. */
  private static replay(events: ${entity}Event[]): ${entity}State | null {
    return events.reduce<${entity}State | null>(
      (state, event) => ${repo}.next(state, event),
      null,
    );
  }

  private static next(state: ${entity}State | null, event: ${entity}Event): ${entity}State {
    if (event._type === "${entity}Declared") {
      const { payload } = event;
      return {
        id: event.aggregateId,
        ownerId: event.userId,
        name: payload.name,
        notes: payload.notes,
        value: new Money(payload.value, payload.currency),
        declaredAt: payload.declaredAt,
        deleted: false,
      };
    }

    if (state == null) {
      throw new Error(
        "[${name}] " + event._type + " precedes the declaration",
      );
    }

    switch (event._type) {
      case "${entity}ValueUpdated":
        return {
          ...state,
          value: new Money(event.payload.value, event.payload.currency),
        };
      case "${entity}DetailsEdited":
        return { ...state, ...event.payload };
      case "${entity}Removed":
        return { ...state, deleted: true };
    }
  }
}
`;
}

export function entitySchemaTemplate(names: EsNames): string {
  const { entityCamel, name } = names;
  return `import { currencies } from "px-const";
import { z } from "zod";

export const ${entityCamel}RequiredSchema = z.object({
  name: z.string().trim().min(1),
  value: z.number().min(0).describe("in the ${name.replace(/-/g, " ")}'s currency"),
  currency: z.enum(currencies),
});

/** An edit may null these: the customer can withdraw the value. */
export const ${entityCamel}ClearableSchema = z.object({});

/** Null until stated. An edit may omit them but never null them. */
export const ${entityCamel}StatedSchema = z.object({
  notes: z.string().trim().nullable(),
});

export const ${entityCamel}NullableSchema = z.object({
  ...${entityCamel}ClearableSchema.shape,
  ...${entityCamel}StatedSchema.shape,
});

export const ${entityCamel}Schema = z.object({
  ...${entityCamel}RequiredSchema.shape,
  ...${entityCamel}NullableSchema.shape,
});
`;
}

export function commandsSchemaTemplate(names: EsNames): string {
  const { entity, entityCamel, code, name } = names;
  return `import { z } from "zod";
import { unwrapNullable } from "../../../../../_shared/unwrap-nullable";
import {
  ${entityCamel}ClearableSchema,
  ${entityCamel}NullableSchema,
  ${entityCamel}RequiredSchema,
  ${entityCamel}StatedSchema,
} from "../schemas/${name}.schema";

const ${entityCamel}Id = z.string().regex(/^${code}_/, "Invalid ${entityCamel} id");

export const declare${entity}Schema = ${entityCamel}RequiredSchema.extend(
  unwrapNullable(${entityCamel}NullableSchema).shape,
);

export type Declare${entity}CommandInput = z.infer<typeof declare${entity}Schema>;

export const edit${entity}Schema = z.object({
  id: ${entityCamel}Id,
  fields: ${entityCamel}RequiredSchema
    .partial()
    .extend(${entityCamel}ClearableSchema.partial().shape)
    .extend(unwrapNullable(${entityCamel}StatedSchema).shape)
    .refine((fields) => Object.keys(fields).length > 0, "Nothing to edit"),
});

export type Edit${entity}CommandInput = z.infer<typeof edit${entity}Schema>;

export const remove${entity}Schema = z.object({ id: ${entityCamel}Id });

export type Remove${entity}CommandInput = z.infer<typeof remove${entity}Schema>;
`;
}

export function declareCommandTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import type { CommandContext } from "@plannix/es-core";
import { ${entity} } from "../../domain/${name}.aggregate";
import type { I${pluralPascal}Repository } from "../../repos/${plural}.repo";
import type { Declare${entity}CommandInput } from "../${name}-commands.schema";

export class Declare${entity}Command {
  constructor(private readonly deps: { repo: I${pluralPascal}Repository }) {}

  async execute(context: CommandContext, input: Declare${entity}CommandInput): Promise<void> {
    const aggregate = ${entity}.create(context, {
      name: input.name,
      notes: input.notes ?? "",
      value: input.value,
      currency: input.currency,
    });
    await this.deps.repo.save(aggregate, context);
  }
}
`;
}

export function editCommandTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import type { CommandContext } from "@plannix/es-core";
import { DomainError } from "../../../../../../_shared/domain-error";
import type { ${entity}Changes } from "../../domain/${name}.aggregate";
import type { I${pluralPascal}Repository } from "../../repos/${plural}.repo";
import type { Edit${entity}CommandInput } from "../${name}-commands.schema";

export class Edit${entity}Command {
  constructor(private readonly deps: { repo: I${pluralPascal}Repository }) {}

  async execute(context: CommandContext, input: Edit${entity}CommandInput): Promise<void> {
    const aggregate = await this.deps.repo.findById(input.id, context);
    if (aggregate == null) {
      throw new DomainError("${entity} not found", "NOT_FOUND");
    }
    aggregate.edit(context, toChanges(input.fields));
    await this.deps.repo.save(aggregate, context);
  }
}

function toChanges(fields: Edit${entity}CommandInput["fields"]): ${entity}Changes {
  return {
    ...(fields.value !== undefined && { value: fields.value }),
    ...(fields.currency !== undefined && { currency: fields.currency }),
    ...(fields.name !== undefined && { name: fields.name }),
    ...(fields.notes != null && { notes: fields.notes }),
  };
}
`;
}

export function removeCommandTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import type { CommandContext } from "@plannix/es-core";
import { DomainError } from "../../../../../../_shared/domain-error";
import type { I${pluralPascal}Repository } from "../../repos/${plural}.repo";
import type { Remove${entity}CommandInput } from "../${name}-commands.schema";

export class Remove${entity}Command {
  constructor(private readonly deps: { repo: I${pluralPascal}Repository }) {}

  async execute(context: CommandContext, input: Remove${entity}CommandInput): Promise<void> {
    const aggregate = await this.deps.repo.findById(input.id, context);
    if (aggregate == null) {
      throw new DomainError("${entity} not found", "NOT_FOUND");
    }
    aggregate.markDeleted(context);
    await this.deps.repo.save(aggregate, context);
  }
}
`;
}

export function moduleInterfaceTemplate(names: EsNames): string {
  const { entity, entityCamel, name, pluralPascal } = names;
  return `import type { CommandContext } from "@plannix/es-core";
import type {
  Declare${entity}CommandInput,
  Edit${entity}CommandInput,
  Remove${entity}CommandInput,
} from "./core/commands/${name}-commands.schema";
import type { ${entity}State } from "./core/domain/${name}.aggregate";

export interface ${pluralPascal}Module {
  /** Live ones only: a removed ${entityCamel} never leaves the module. */
  list${pluralPascal}(context: CommandContext): Promise<${entity}State[]>;
  find${entity}(context: CommandContext, id: string): Promise<${entity}State>;
  declare${entity}(context: CommandContext, input: Declare${entity}CommandInput): Promise<void>;
  edit${entity}(context: CommandContext, input: Edit${entity}CommandInput): Promise<void>;
  remove${entity}(context: CommandContext, input: Remove${entity}CommandInput): Promise<void>;
}
`;
}

export function moduleImplTemplate(names: EsNames): string {
  const { entity, entityCamel, agType, name, pluralPascal, plural } = names;
  return `import type { Logger } from "be-utils/logging";
import type { WealthEventStore } from "../../../_shared/wealth-db";
import { upcasting } from "../../../_shared/wealth-event-store";
import { Declare${entity}Command } from "./core/commands/declare-${name}/declare-${name}.ch";
import { Edit${entity}Command } from "./core/commands/edit-${name}/edit-${name}.ch";
import { Remove${entity}Command } from "./core/commands/remove-${name}/remove-${name}.ch";
import { ${entityCamel}Upcaster } from "./core/events/${name}.upcaster";
import { Find${entity}QueryHandler } from "./core/queries/find-${name}/find-${name}.qh";
import { List${pluralPascal}QueryHandler } from "./core/queries/list-${plural}/list-${plural}.qh";
import type { ${pluralPascal}Module } from "./${plural}.module";
import { ${pluralPascal}EventStoreRepository } from "./implementations/${plural}.eventStoreRepo";

export function create${pluralPascal}Module(deps: {
  eventStore: WealthEventStore;
  logger: Logger;
}): ${pluralPascal}Module {
  const repo = new ${pluralPascal}EventStoreRepository({
    store: upcasting(deps.eventStore, {
      aggregateType: "${agType}",
      upcaster: ${entityCamel}Upcaster,
    }),
  });

  return {
    list${pluralPascal}: (context) => new List${pluralPascal}QueryHandler({ repo }).handle(context),
    find${entity}: (context, id) => new Find${entity}QueryHandler({ repo }).handle(context, id),

    declare${entity}: (context, input) =>
      new Declare${entity}Command({ repo }).execute(context, input),
    edit${entity}: (context, input) =>
      new Edit${entity}Command({ repo }).execute(context, input),
    remove${entity}: (context, input) =>
      new Remove${entity}Command({ repo }).execute(context, input),
  };
}
`;
}

export function indexTemplate(names: EsNames): string {
  const { entity, name, pluralPascal, plural } = names;
  return `export type {
  Declare${entity}CommandInput,
  Edit${entity}CommandInput,
  Remove${entity}CommandInput,
} from "./internal/core/commands/${name}-commands.schema";
export type { ${pluralPascal}Module } from "./internal/${plural}.module";
export { create${pluralPascal}Module } from "./internal/${plural}.module.impl";
`;
}

export function subdomainConfigTemplate(names: EsNames): string {
  const { entity, entityCamel, agType, name, plural } = names;
  return `import { ${entity}Projector } from "../../_projections/${plural}/${name}.projector";
import type { ${entity}ReadModel } from "../../_projections/${plural}/repos/${name}.read-model";
import { ${entityCamel}Upcaster } from "./internal/core/events/${name}.upcaster";

export const ${entityCamel}SubdomainConfig = {
  agType: "${agType}" as const,
  detailType: "${entity}Event",
  projector: new ${entity}Projector(),
  upcaster: ${entityCamel}Upcaster,
  buildSummary(readModel: ${entity}ReadModel): Record<string, unknown> {
    return {
      value: readModel.value,
      currency: readModel.currency,
      status: readModel.status,
    };
  },
};
`;
}

export function findQueryTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import type { CommandContext } from "@plannix/es-core";
import { DomainError } from "../../../../../../_shared/domain-error";
import type { ${entity}State } from "../../domain/${name}.aggregate";
import type { I${pluralPascal}Repository } from "../../repos/${plural}.repo";

export class Find${entity}QueryHandler {
  constructor(private readonly deps: { repo: Pick<I${pluralPascal}Repository, "findById"> }) {}

  async handle(context: CommandContext, id: string): Promise<${entity}State> {
    const aggregate = await this.deps.repo.findById(id, context);
    if (aggregate == null || aggregate.snapshot.deleted) {
      throw new DomainError("${entity} not found", "NOT_FOUND");
    }
    return aggregate.snapshot;
  }
}
`;
}

export function listStatesQueryTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import type { CommandContext } from "@plannix/es-core";
import type { ${entity}State } from "../../domain/${name}.aggregate";
import type { I${pluralPascal}Repository } from "../../repos/${plural}.repo";

export class List${pluralPascal}QueryHandler {
  constructor(private readonly deps: { repo: Pick<I${pluralPascal}Repository, "listByUser"> }) {}

  async handle(context: CommandContext): Promise<${entity}State[]> {
    const aggregates = await this.deps.repo.listByUser(context);
    return aggregates.map((aggregate) => aggregate.snapshot);
  }
}
`;
}

export function projectionsIndexTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `export { handle${entity}Event } from "./handle-${name}-event";
export type { ${entity}ReadModel } from "./repos/${name}.read-model";
export { ${pluralPascal}ProjectionDynamoRepository } from "./implementations/${plural}-projections.dynamoRepo";
export { Get${entity}ByIdQueryHandler } from "./queries/get-${name}-by-id/get-${name}-by-id.qh";
export type { Get${entity}ByIdOutput } from "./queries/get-${name}-by-id/get-${name}-by-id.schema";
export { Get${pluralPascal}QueryHandler } from "./queries/get-${plural}/get-${plural}.qh";
export type { Get${pluralPascal}Output } from "./queries/get-${plural}/get-${plural}.schema";
export type { I${pluralPascal}ProjectionRepository } from "./repos/${plural}-projection.repo";
`;
}
