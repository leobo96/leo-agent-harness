import { afterEach, describe, expect, it, vi } from "vitest";
import { RecordingLogger } from "../logger-port/logger.port";
import { wrapHandler } from "./wrap-handler";

type EnvName = "TABLE" | "STAGE";

afterEach(() => {
  vi.unstubAllEnvs();
});

class FlushSpyLogger extends RecordingLogger {
  readonly flushes: number[] = [];

  override async flush(timeoutMs?: number): Promise<void> {
    this.flushes.push(timeoutMs ?? -1);
  }
}

describe("wrapHandler", () => {
  it("returns the handler result and exposes env and logger", async () => {
    vi.stubEnv("TABLE", "orders");
    vi.stubEnv("STAGE", "dev");
    const logger = new FlushSpyLogger();
    const main = wrapHandler<{ id: string }, string, EnvName>({
      envVarNames: ["TABLE", "STAGE"],
      logger,
      handler: async (event, context) => `${context.env("TABLE")}:${context.env("STAGE")}:${event.id}`,
    });
    await expect(main({ id: "1" })).resolves.toBe("orders:dev:1");
    expect(logger.entries).toEqual([]);
  });

  it("flushes the logger after success with the flush timeout", async () => {
    vi.stubEnv("TABLE", "orders");
    const logger = new FlushSpyLogger();
    const main = wrapHandler<null, number, "TABLE">({
      envVarNames: ["TABLE"],
      logger,
      handler: async () => 1,
    });
    await main(null);
    expect(logger.flushes).toEqual([2000]);
  });

  it("logs, rethrows and still flushes when the handler throws", async () => {
    vi.stubEnv("TABLE", "orders");
    const logger = new FlushSpyLogger();
    const failure = new Error("boom");
    const main = wrapHandler<null, number, "TABLE">({
      envVarNames: ["TABLE"],
      logger,
      handler: async () => {
        throw failure;
      },
    });
    await expect(main(null)).rejects.toBe(failure);
    expect(logger.entries).toEqual([{ level: "error", error: failure, context: undefined }]);
    expect(logger.flushes).toEqual([2000]);
  });

  it("names every missing environment variable and reports it through the logger", async () => {
    vi.stubEnv("TABLE", "orders");
    vi.stubEnv("STAGE", undefined);
    const logger = new FlushSpyLogger();
    const main = wrapHandler<null, number, EnvName>({
      envVarNames: ["TABLE", "STAGE"],
      logger,
      handler: async () => 1,
    });
    await expect(main(null)).rejects.toThrow("Missing environment variables: STAGE");
    expect(logger.entries).toHaveLength(1);
    expect(logger.flushes).toEqual([2000]);
  });

  it("reads the environment per invocation", async () => {
    vi.stubEnv("TABLE", "first");
    const main = wrapHandler<null, string, "TABLE">({
      envVarNames: ["TABLE"],
      logger: new FlushSpyLogger(),
      handler: async (_event, context) => context.env("TABLE"),
    });
    await expect(main(null)).resolves.toBe("first");
    vi.stubEnv("TABLE", "second");
    await expect(main(null)).resolves.toBe("second");
  });
});
