import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RecordingLogger } from "../logger-port/logger.port";
import { LoggerProvider, NoopLoggerProvider, useLogger } from "./logger-context";

function Probe({ onLogger }: { onLogger: (logger: ReturnType<typeof useLogger>) => void }) {
  onLogger(useLogger());
  return <span>probe</span>;
}

describe("logger context", () => {
  it("gives the hook the provided logger", () => {
    const logger = new RecordingLogger();
    let received: unknown;
    const html = renderToString(
      <LoggerProvider logger={logger}>
        <Probe onLogger={(value) => (received = value)} />
      </LoggerProvider>,
    );
    expect(html).toContain("probe");
    expect(received).toBe(logger);
  });

  it("throws outside a provider", () => {
    expect(() => renderToString(<Probe onLogger={() => {}} />)).toThrow(
      "useLogger must be used within a LoggerProvider",
    );
  });

  it("NoopLoggerProvider supplies a logger that swallows entries", () => {
    let received: ReturnType<typeof useLogger> | undefined;
    renderToString(
      <NoopLoggerProvider>
        <Probe onLogger={(value) => (received = value)} />
      </NoopLoggerProvider>,
    );
    expect(received).toBeDefined();
    expect(() => received?.log("info", "x")).not.toThrow();
  });
});
