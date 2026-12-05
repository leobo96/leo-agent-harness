import type { EsNames } from "./es-names";

const OWNER = `const owner = new CommandContext({
  userId: "user-1",
  now: new Date("2026-05-01T10:00:00.000Z"),
});`;

const LIABILITY = `/** The event store is shared by every wealth subdomain, so reads return other streams too. */
function liabilityOpened(context: CommandContext) {
  return createDomainEvent({
    _type: "LiabilityOpened",
    _version: 1,
    aggregateId: "liab_1",
    aggregateType: "liabilities",
    payload: {},
    context,
  });
}`;

const DECLARATION = `{
  name: "Main",
  notes: "",
  value: 10_000,
  currency: "EUR",
}`;

export function aggregateTestTemplate(names: EsNames): string {
  const { entity, name, code } = names;
  return `import { CommandContext } from "@plannix/es-core";
import { describe, expect, it } from "vitest";
import { DomainError } from "../../../../../../_shared/domain-error";
import {
  ${entity},
  type ${entity}Declaration,
} from "../${name}.aggregate";

${OWNER}

const DECLARATION: ${entity}Declaration = ${DECLARATION};

function declared(): ${entity} {
  const aggregate = ${entity}.create(owner, DECLARATION);
  aggregate.drainEvents();
  return aggregate;
}

function eventNames(aggregate: ${entity}): string[] {
  return aggregate.drainEvents().map((event) => event._type);
}

function errorCode(action: () => void): string | null {
  try {
    action();
    return null;
  } catch (err) {
    return err instanceof DomainError ? err.code : "unexpected";
  }
}


describe("${entity}", () => {
  it("mints a ${code}_ id and collects the declaration", () => {
    const aggregate = ${entity}.create(owner, DECLARATION);

    expect(aggregate.id).toMatch(/^${code}_/);
    expect(eventNames(aggregate)).toEqual(["${entity}Declared"]);
  });

  it("emits nothing for an edit that restates current values", () => {
    const aggregate = declared();

    aggregate.edit(owner, { value: 10_000, name: "Main" });

    expect(aggregate.drainEvents()).toEqual([]);
  });

  it("emits the value change before the details", () => {
    const aggregate = declared();

    aggregate.edit(owner, { name: "Renamed", value: 12_000 });

    expect(eventNames(aggregate)).toEqual([
      "${entity}ValueUpdated",
      "${entity}DetailsEdited",
    ]);
  });

  it("carries the current value on a currency-only change", () => {
    const aggregate = declared();

    aggregate.edit(owner, { currency: "USD" });

    const [event] = aggregate.drainEvents();
    expect(event?._type).toBe("${entity}ValueUpdated");
    if (event?._type === "${entity}ValueUpdated") {
      expect(event.payload).toMatchObject({ value: 10_000, currency: "USD" });
    }
  });

  it("reports an edit once deleted as not found, and treats a second delete as done", () => {
    const aggregate = declared();
    aggregate.markDeleted(owner);
    aggregate.drainEvents();

    aggregate.markDeleted(owner);

    expect(aggregate.drainEvents()).toEqual([]);
    expect(errorCode(() => aggregate.edit(owner, { value: 1 }))).toBe(
      "NOT_FOUND",
    );
  });

  it("derives the same id for a retried declaration", () => {
    const request = () =>
      new CommandContext({ userId: "user-1", idempotencyKey: "req-1" });

    expect(${entity}.create(request(), DECLARATION).id).toBe(
      ${entity}.create(request(), DECLARATION).id,
    );
  });

  it("refuses a blank name or a negative value, on declare and on edit", () => {
    expect(
      errorCode(() => ${entity}.create(owner, { ...DECLARATION, name: " " })),
    ).toBe("GUARD_FAILED");
    expect(
      errorCode(() => ${entity}.create(owner, { ...DECLARATION, value: -1 })),
    ).toBe("GUARD_FAILED");
    const aggregate = declared();
    expect(errorCode(() => aggregate.edit(owner, { value: -1 }))).toBe("GUARD_FAILED");
    expect(aggregate.drainEvents()).toEqual([]);
  });
});
`;
}

export function engineTestTemplate(names: EsNames): string {
  const { entity, name, code } = names;
  return `import { describe, expect, it } from "vitest";
import { ${entity}Engine } from "../${name}.engine";

describe("${entity}Engine", () => {
  it("dates a price point at the value, in its currency", () => {
    const at = new Date("2026-01-01T00:00:00.000Z");

    expect(
      ${entity}Engine.pricePoint({
        assetId: "${code}_1",
        value: 5_000,
        currency: "USD",
        at,
      }),
    ).toEqual({
      timestamp: at,
      value: 5_000,
      currency: "USD",
      xRate: 1,
      assetId: "${code}_1",
      source: "event",
    });
  });
});
`;
}

export function eventStoreRepoTestTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal, code } = names;
  const repo = `${pluralPascal}EventStoreRepository`;
  return `import {
  CommandContext,
  createDomainEvent,
  InMemoryEventStore,
} from "@plannix/es-core";
import { describe, expect, it } from "vitest";
import { DomainError } from "../../../../../_shared/domain-error";
import type { WealthEvent } from "../../../../../_shared/wealth-event";
import {
  ${entity},
  type ${entity}Changes,
} from "../../core/domain/${name}.aggregate";
import {
  create${entity}Event,
  type ${entity}Event,
} from "../../core/events/${name}.events";
import { ${repo} } from "../${plural}.eventStoreRepo";

${OWNER}

function declared(): ${entity} {
  return ${entity}.create(owner, ${DECLARATION});
}

function setUp() {
  const store = new InMemoryEventStore<${entity}Event>();
  return { store, repo: new ${repo}({ store }) };
}

${LIABILITY}


/** Narrows a lookup the test expects to hit. */
async function loaded<T>(found: Promise<T | undefined>): Promise<T> {
  const value = await found;
  if (value === undefined) throw new Error("Expected a stored aggregate");
  return value;
}

describe("${repo}", () => {
  it("hides a missing and a foreign aggregate behind the same NOT_FOUND", async () => {
    const { repo } = setUp();
    const aggregate = declared();
    await repo.save(aggregate, owner);
    const stranger = new CommandContext({ userId: "user-2" });

    expect(await repo.findById("${code}_missing", owner)).toBeUndefined();
    expect(await repo.findById(aggregate.id, stranger)).toBeUndefined();
  });

  it("refuses a stream that changes an aggregate before declaring it", async () => {
    const { store, repo } = setUp();
    await store.appendEvents(
      "${code}_x",
      [
        create${entity}Event("${entity}ValueUpdated", "${code}_x", owner, {
          value: 1,
          currency: "EUR",
          observedAt: owner.now.toISOString(),
        }),
      ],
      0,
    );

    await expect(repo.findById("${code}_x", owner)).rejects.toThrow(
      "precedes the declaration",
    );
  });

  it("reports another subdomain's stream as not found", async () => {
    const store = new InMemoryEventStore<WealthEvent<string, unknown>>();
    await store.appendEvents("liab_1", [liabilityOpened(owner)], 0);
    const repo = new ${repo}({ store });

    expect(await repo.findById("liab_1", owner)).toBeUndefined();
  });

  it("refuses a request key already spent on another aggregate", async () => {
    const { repo } = setUp();
    const kept = declared();
    const removed = declared();
    await repo.save(kept, owner);
    await repo.save(removed, owner);
    const request = () => new CommandContext({ userId: "user-1", idempotencyKey: "k" });
    const spent = request();
    const toRemove = await loaded(repo.findById(removed.id, spent));
    toRemove.markDeleted(spent);
    await repo.save(toRemove, spent);

    const reused = request();
    const toEdit = await loaded(repo.findById(kept.id, reused));
    toEdit.edit(reused, { value: 1 });

    await expect(repo.save(toEdit, reused)).rejects.toThrow("already applied");
  });

  it("saves the same aggregate twice without a version conflict", async () => {
    const { store, repo } = setUp();
    const created = declared();
    await repo.save(created, owner);

    const aggregate = await loaded(repo.findById(created.id, owner));
    aggregate.edit(owner, { value: 12_000 });
    await repo.save(aggregate, owner);
    aggregate.edit(owner, { name: "Renamed" });
    await repo.save(aggregate, owner);

    expect(await store.loadEvents(created.id)).toHaveLength(3);
  });

  it.each<[string, ${entity}Changes[]]>([
    ["a declaration alone", []],
    ["a value change", [{ value: 12_000 }]],
    ["a currency-only change", [{ currency: "USD" }]],
    ["a details edit", [{ name: "Renamed", notes: "x" }]],
    ["two edits", [{ value: 5, notes: "x" }, { name: "Renamed" }]],
  ])("reloads the state the mutators produced after %s", async (_label, edits) => {
    const { repo } = setUp();
    const aggregate = declared();
    for (const changes of edits) aggregate.edit(owner, changes);
    await repo.save(aggregate, owner);

    expect((await loaded(repo.findById(aggregate.id, owner))).snapshot).toEqual(
      aggregate.snapshot,
    );
  });

  it("reloads the state the mutators produced after a delete", async () => {
    const { repo } = setUp();
    const aggregate = declared();
    aggregate.markDeleted(owner);
    await repo.save(aggregate, owner);

    expect((await loaded(repo.findById(aggregate.id, owner))).snapshot).toEqual(
      aggregate.snapshot,
    );
  });
});

describe("${repo}.listByUser", () => {
  it("lists the caller's live aggregates only", async () => {
    const store = new InMemoryEventStore<WealthEvent<string, unknown>>();
    const repo = new ${repo}({ store });
    const stranger = new CommandContext({ userId: "user-2", now: owner.now });
    const kept = declared();
    const removed = declared();
    removed.markDeleted(owner);
    await repo.save(kept, owner);
    await repo.save(removed, owner);
    await repo.save(${entity}.create(stranger, ${DECLARATION}), stranger);

    const listed = await repo.listByUser(owner);

    expect(listed.map((aggregate) => aggregate.snapshot)).toEqual([kept.snapshot]);
  });
});
`;
}

export function commandsTestTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal, agType } = names;
  return `import { CommandContext, InMemoryEventStore } from "@plannix/es-core";
import { describe, expect, it } from "vitest";
import { ${entity}Projector } from "../../../../../../_projections/${plural}/${name}.projector";
import type { ${entity}Event } from "../../events/${name}.events";
import { ${pluralPascal}EventStoreRepository } from "../../../implementations/${plural}.eventStoreRepo";
import { Declare${entity}Command } from "../declare-${name}/declare-${name}.ch";
import { Edit${entity}Command } from "../edit-${name}/edit-${name}.ch";
import { Remove${entity}Command } from "../remove-${name}/remove-${name}.ch";

${OWNER}

const projector = new ${entity}Projector();

async function declared() {
  const store = new InMemoryEventStore<${entity}Event>();
  const repo = new ${pluralPascal}EventStoreRepository({ store });
  await new Declare${entity}Command({ repo }).execute(owner, ${DECLARATION});
  const [first] = await store.loadEventsByUserId("user-1", "${agType}");
  const id = first?.aggregateId ?? "";
  const readModel = async () => projector.rebuild(await store.loadEvents(id));
  return { store, repo, id, readModel };
}

describe("${entity} commands", () => {
  it("declares one per idempotency key", async () => {
    const store = new InMemoryEventStore<${entity}Event>();
    const command = new Declare${entity}Command({
      repo: new ${pluralPascal}EventStoreRepository({ store }),
    });
    const request = () =>
      new CommandContext({ userId: "user-1", idempotencyKey: "req-1" });

    await command.execute(request(), ${DECLARATION});
    await command.execute(request(), ${DECLARATION});

    expect(await store.loadEventsByUserId("user-1", "${agType}")).toHaveLength(1);
  });

  it("declares with an empty note when none is given", async () => {
    const store = new InMemoryEventStore<${entity}Event>();
    await new Declare${entity}Command({
      repo: new ${pluralPascal}EventStoreRepository({ store }),
    }).execute(owner, { name: "Main", value: 10_000, currency: "EUR" });

    const [first] = await store.loadEventsByUserId("user-1", "${agType}");
    expect(
      await projector.rebuild(await store.loadEvents(first?.aggregateId ?? "")),
    ).toMatchObject({ notes: "" });
  });

  it("edits the stored value and details", async () => {
    const { repo, id, readModel } = await declared();

    await new Edit${entity}Command({ repo }).execute(owner, {
      id,
      fields: { value: 12_000, name: "Renamed" },
    });

    expect(await readModel()).toMatchObject({ value: 12_000, name: "Renamed" });
  });

  it("removes once, and treats a second remove as done", async () => {
    const { store, repo, id, readModel } = await declared();
    const remove = new Remove${entity}Command({ repo });

    await remove.execute(owner, { id });
    await remove.execute(owner, { id });

    expect((await readModel())?.status).toBe("removed");
    expect(await store.loadEvents(id)).toHaveLength(2);
  });

  it("hides another user's aggregate", async () => {
    const { repo, id } = await declared();
    const stranger = new CommandContext({ userId: "user-2" });

    await expect(
      new Edit${entity}Command({ repo }).execute(stranger, {
        id,
        fields: { value: 1 },
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
`;
}

export function queriesTestTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal, agType } = names;
  return `import { CommandContext, InMemoryEventStore } from "@plannix/es-core";
import { describe, expect, it } from "vitest";
import type { ${entity}ReadModel } from "../../repos/${name}.read-model";
import { ${pluralPascal}ProjectionDynamoRepository } from "../../implementations/${plural}-projections.dynamoRepo";
import { handle${entity}Event } from "../../handle-${name}-event";
import { ${entity} } from "../../../../modules/${plural}/internal/core/domain/${name}.aggregate";
import type { ${entity}Event } from "../../../../modules/${plural}/internal/core/events/${name}.events";
import { ${pluralPascal}EventStoreRepository } from "../../../../modules/${plural}/internal/implementations/${plural}.eventStoreRepo";
import { Get${entity}ByIdQueryHandler } from "../get-${name}-by-id/get-${name}-by-id.qh";
import { get${entity}ByIdOutputSchema } from "../get-${name}-by-id/get-${name}-by-id.schema";
import { Get${pluralPascal}QueryHandler } from "../get-${plural}/get-${plural}.qh";

${OWNER}

async function oneKeptOneRemoved() {
  const events = new InMemoryEventStore<${entity}Event>();
  const repo = new ${pluralPascal}EventStoreRepository({ store: events });
  const kept = ${entity}.create(owner, ${DECLARATION});
  const removed = ${entity}.create(owner, ${DECLARATION});
  removed.markDeleted(owner);
  await repo.save(kept, owner);
  await repo.save(removed, owner);
  const readDb: Record<string, ${entity}ReadModel> = {};
  const projections = new ${pluralPascal}ProjectionDynamoRepository({ readDb });
  for (const event of await events.loadEventsByUserId("user-1", "${agType}")) {
    await handle${entity}Event(event, { projections });
  }
  return { projections, keptId: kept.id, removedId: removed.id };
}

describe("${entity} queries", () => {
  it("lists live ones in the wire shape", async () => {
    const { projections, keptId } = await oneKeptOneRemoved();

    const listed = await new Get${pluralPascal}QueryHandler({ readRepo: projections }).handle(
      "user-1",
    );

    expect(listed.map((item) => item.id)).toEqual([keptId]);
    expect(get${entity}ByIdOutputSchema.safeParse(listed[0]).success).toBe(true);
    expect(get${entity}ByIdOutputSchema.safeParse({ ...listed[0], value: -1 }).success).toBe(
      false,
    );
  });

  it("hides a removed one and another user's by id", async () => {
    const { projections, keptId, removedId } = await oneKeptOneRemoved();
    const byId = new Get${entity}ByIdQueryHandler({ readRepo: projections });

    await expect(byId.handle("user-1", removedId)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(byId.handle("user-2", keptId)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});
`;
}

export function projectorTestTemplate(names: EsNames): string {
  const { entity, name, plural } = names;
  return `import { CommandContext } from "@plannix/es-core";
import { describe, expect, it } from "vitest";
import { ${entity} } from "../../../modules/${plural}/internal/core/domain/${name}.aggregate";
import { ${entity}Projector } from "../${name}.projector";

${OWNER}

function stream() {
  const aggregate = ${entity}.create(owner, ${DECLARATION});
  aggregate.edit(owner, { value: 12_000, currency: "USD" });
  return aggregate.drainEvents().map((event, index) => ({
    ...event,
    aggregateSequence: index + 1,
  }));
}

describe("${entity}Projector", () => {
  it("appends a price point per value change, in the new currency", () => {
    const readModel = new ${entity}Projector().rebuild(stream());

    expect(readModel).toMatchObject({
      value: 12_000,
      currency: "USD",
      aggregateVersion: 2,
    });
    expect(
      readModel?.pricePoints.map((point) => [point.value, point.currency]),
    ).toEqual([
      [10_000, "EUR"],
      [12_000, "USD"],
    ]);
  });

  it("refuses an event that skips one it has not seen", () => {
    const projector = new ${entity}Projector();
    const [declaration, update] = stream();
    if (declaration == null || update == null) throw new Error("empty stream");
    const readModel = projector.apply(declaration, null);

    expect(() =>
      projector.apply({ ...update, aggregateSequence: 3 }, readModel),
    ).toThrow("expected sequence 2");
  });

  it("ignores an event the read model already holds", () => {
    const projector = new ${entity}Projector();
    const events = stream();
    const readModel = projector.rebuild(events);
    const [declaration] = events;
    if (readModel == null || declaration == null) throw new Error("empty stream");

    expect(projector.apply(declaration, readModel)).toBe(readModel);
  });
});
`;
}

export function projectionRepoTestTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import { CommandContext, InMemoryEventStore } from "@plannix/es-core";
import { describe, expect, it } from "vitest";
import { ${entity} } from "../../../../modules/${plural}/internal/core/domain/${name}.aggregate";
import type { ${entity}Event } from "../../../../modules/${plural}/internal/core/events/${name}.events";
import { ${pluralPascal}EventStoreRepository } from "../../../../modules/${plural}/internal/implementations/${plural}.eventStoreRepo";
import { ${entity}Projector } from "../../${name}.projector";
import type { ${entity}ReadModel } from "../../repos/${name}.read-model";
import { ${pluralPascal}ProjectionDynamoRepository } from "../${plural}-projections.dynamoRepo";

${OWNER}

/** One live and one removed read model, projected from their committed streams. */
async function keptAndRemoved() {
  const events = new InMemoryEventStore<${entity}Event>();
  const repo = new ${pluralPascal}EventStoreRepository({ store: events });
  const kept = ${entity}.create(owner, ${DECLARATION});
  const removed = ${entity}.create(owner, ${DECLARATION});
  removed.markDeleted(owner);
  await repo.save(kept, owner);
  await repo.save(removed, owner);
  const project = async (id: string): Promise<${entity}ReadModel> => {
    const readModel = new ${entity}Projector().rebuild(await events.loadEvents(id));
    if (readModel == null) throw new Error("Expected a committed stream");
    return readModel;
  };
  return { kept: await project(kept.id), removed: await project(removed.id) };
}

describe("${pluralPascal}ProjectionDynamoRepository", () => {
  it("finds a read model by id and misses an unknown one", async () => {
    const { kept } = await keptAndRemoved();
    const projections = new ${pluralPascal}ProjectionDynamoRepository({ readDb: { [kept.id]: kept } });

    expect(await projections.findById("user-1", kept.id)).toEqual(kept);
    expect(await projections.findById("user-1", "missing")).toBeUndefined();
  });

  it("lists a user's read models, removed ones only when asked", async () => {
    const { kept, removed } = await keptAndRemoved();
    const projections = new ${pluralPascal}ProjectionDynamoRepository({
      readDb: { [kept.id]: kept, [removed.id]: removed },
    });

    expect(await projections.listByUser("user-1")).toEqual([kept]);
    expect(await projections.listByUser("user-1", { includeDeleted: true })).toEqual([
      kept,
      removed,
    ]);
    expect(await projections.listByUser("user-2")).toEqual([]);
  });

  it("saves a read model into the read db", async () => {
    const { kept } = await keptAndRemoved();
    const readDb: Record<string, ${entity}ReadModel> = {};

    await new ${pluralPascal}ProjectionDynamoRepository({ readDb }).save(kept);

    expect(readDb).toEqual({ [kept.id]: kept });
  });
});
`;
}

export function sideEffectTestTemplate(names: EsNames): string {
  const { entity, name, plural, pluralPascal } = names;
  return `import { CommandContext, InMemoryEventStore } from "@plannix/es-core";
import { describe, expect, it } from "vitest";
import { ${entity}Projector } from "../${name}.projector";
import type { ${entity}ReadModel } from "../repos/${name}.read-model";
import { ${pluralPascal}ProjectionDynamoRepository } from "../implementations/${plural}-projections.dynamoRepo";
import { ${entity} } from "../../../modules/${plural}/internal/core/domain/${name}.aggregate";
import type { ${entity}Event } from "../../../modules/${plural}/internal/core/events/${name}.events";
import { ${pluralPascal}EventStoreRepository } from "../../../modules/${plural}/internal/implementations/${plural}.eventStoreRepo";
import { handle${entity}Event } from "../handle-${name}-event";

${OWNER}

describe("handle${entity}Event", () => {
  it("saves the read model each committed event leads to, once", async () => {
    const events = new InMemoryEventStore<${entity}Event>();
    const aggregate = ${entity}.create(owner, ${DECLARATION});
    aggregate.edit(owner, { value: 12_000 });
    await new ${pluralPascal}EventStoreRepository({ store: events }).save(aggregate, owner);
    const stream = await events.loadEvents(aggregate.id);
    const readDb: Record<string, ${entity}ReadModel> = {};
    const projections = new ${pluralPascal}ProjectionDynamoRepository({ readDb });

    for (const event of [...stream, ...stream]) {
      await handle${entity}Event(event, { projections });
    }

    expect(readDb).toEqual({ [aggregate.id]: new ${entity}Projector().rebuild(stream) });
  });
});
`;
}

export function moduleTestTemplate(names: EsNames): string {
  const { entity, plural, pluralPascal } = names;
  return `import { CommandContext, InMemoryEventStore } from "@plannix/es-core";
import { NoopLogger } from "be-utils/logging";
import { describe, expect, it } from "vitest";
import type { WealthEvent } from "../../../../_shared/wealth-event";
import { create${pluralPascal}Module } from "../${plural}.module.impl";

${OWNER}

function module() {
  const store = new InMemoryEventStore<WealthEvent<string, unknown>>();
  return create${pluralPascal}Module({ eventStore: store, logger: new NoopLogger() });
}

describe("create${pluralPascal}Module", () => {
  it("answers its queries with the aggregate state", async () => {
    const subdomain = module();
    await subdomain.declare${entity}(owner, ${DECLARATION});

    const [listed] = await subdomain.list${pluralPascal}(owner);

    expect(listed?.name).toBe("Main");
    expect(listed?.ownerId).toBe("user-1");
    expect(await subdomain.find${entity}(owner, listed?.id ?? "")).toEqual(listed);
  });

  it("leaves a removed one out and reports it as not found", async () => {
    const subdomain = module();
    await subdomain.declare${entity}(owner, ${DECLARATION});
    const [listed] = await subdomain.list${pluralPascal}(owner);
    const id = listed?.id ?? "";

    await subdomain.remove${entity}(owner, { id });

    expect(await subdomain.list${pluralPascal}(owner)).toEqual([]);
    await expect(subdomain.find${entity}(owner, id)).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
`;
}
