import { describe, expect, it } from "vitest";
import { type Logger, NoopLogger, RecordingLogger } from "./logger.port";

describe("RecordingLogger", () => {
  it("records log and error entries in order", () => {
    const logger = new RecordingLogger();
    const failure = new Error("boom");
    logger.log("info", "started", { tags: { a: "b" } });
    logger.error(failure, { extra: { id: 1 } });
    expect(logger.entries).toEqual([
      { level: "info", message: "started", context: { tags: { a: "b" } } },
      { level: "error", error: failure, context: { extra: { id: 1 } } },
    ]);
  });

  it("resolves flush", async () => {
    await expect(new RecordingLogger().flush()).resolves.toBeUndefined();
  });
});

describe("NoopLogger", () => {
  it("satisfies the port and swallows everything", async () => {
    const logger: Logger = new NoopLogger();
    expect(() => {
      logger.log("warning", "x");
      logger.error(new Error("x"));
    }).not.toThrow();
    await expect(logger.flush(10)).resolves.toBeUndefined();
  });
});
