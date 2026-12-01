// Serves aws-lambda-hono-sst: a new env var is declared once here, then wired in the stack; the composition root validates it.

// TODO(ask): the repo's variables; stacks, typings and the dev process all read this list.
export const envVarNames = ["TABLE_NAME", "EVENT_BUS_NAME"] as const;

export type EnvVarName = (typeof envVarNames)[number];

/** Fail fast at cold start: a missing variable throws here, not mid-request. */
export function requireEnv(
  names: readonly EnvVarName[],
  source: Record<string, string | undefined> = process.env,
): (name: EnvVarName) => string {
  const missing = names.filter((name) => source[name] == null);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }
  return (name) => source[name] ?? "";
}
