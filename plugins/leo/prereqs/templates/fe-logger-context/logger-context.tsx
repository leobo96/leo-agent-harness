// Serves react-query-and-forms: hooks get the Logger from context; tests wrap with a RecordingLogger.
import { createContext, type ReactNode, useContext } from "react";
// Adapt: point at wherever the logger-port template was installed.
import { type Logger, NoopLogger } from "../logger-port/logger.port";

const LoggerContext = createContext<Logger | undefined>(undefined);

export function LoggerProvider({
  logger,
  children,
}: {
  logger: Logger;
  children: ReactNode;
}) {
  return (
    <LoggerContext.Provider value={logger}>{children}</LoggerContext.Provider>
  );
}

export function useLogger(): Logger {
  const logger = useContext(LoggerContext);
  if (logger === undefined) {
    throw new Error("useLogger must be used within a LoggerProvider");
  }
  return logger;
}

/** Default wrapper for tests and stories that do not assert on logs. */
export function NoopLoggerProvider({ children }: { children: ReactNode }) {
  return <LoggerProvider logger={new NoopLogger()}>{children}</LoggerProvider>;
}
