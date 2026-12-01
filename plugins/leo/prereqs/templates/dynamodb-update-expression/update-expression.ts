// Serves aws-lambda-hono-sst/dynamodb: partial updates use a generated expression with positional aliases.
// Adapt: point at wherever the internal-error template was installed.
import { InternalError } from "../internal-error/internal-error";

export type UpdateExpressionParts = {
  ExpressionAttributeNames: Record<string, string>;
  ExpressionAttributeValues?: Record<string, unknown>;
  UpdateExpression: string;
};

/** Aliases are positional (#f0/:v0, #r0) so two field names can never collide. */
export function buildUpdateExpression<T>(
  fields: Partial<T>,
  options: { skipKey?: string; remove?: readonly string[] } = {},
): UpdateExpressionParts {
  const ExpressionAttributeNames: Record<string, string> = {};
  const ExpressionAttributeValues: Record<string, unknown> = {};
  const assignments: string[] = [];

  for (const [key, value] of Object.entries(fields)) {
    if (key === options.skipKey) continue;
    const index = assignments.length;
    ExpressionAttributeNames[`#f${index}`] = key;
    ExpressionAttributeValues[`:v${index}`] = value;
    assignments.push(`#f${index} = :v${index}`);
  }

  const removals = (options.remove ?? [])
    .filter((key) => key !== options.skipKey)
    .map((key, index) => {
      ExpressionAttributeNames[`#r${index}`] = key;
      return `#r${index}`;
    });

  // DynamoDB rejects an empty ExpressionAttributeNames map.
  if (assignments.length === 0 && removals.length === 0) {
    throw new InternalError("no fields to update");
  }

  return {
    ExpressionAttributeNames,
    ...(assignments.length > 0 && { ExpressionAttributeValues }),
    UpdateExpression: [
      ...(assignments.length > 0 ? [`set ${assignments.join(", ")}`] : []),
      ...(removals.length > 0 ? [`remove ${removals.join(", ")}`] : []),
    ].join(" "),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function prune(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(prune).filter((entry) => entry !== undefined);
  }
  if (!isRecord(value)) return value;

  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (entry === undefined) continue;
    const cleaned = prune(entry);
    const emptied = isRecord(cleaned) && Object.keys(cleaned).length === 0;
    if (!emptied) result[key] = cleaned;
  }
  return result;
}

/** Drops `undefined` at every depth, and any object left empty by that. */
export function removeUndefinedDeep(
  value: Record<string, unknown>,
): Record<string, unknown> {
  const pruned = prune(value);
  return isRecord(pruned) ? pruned : {};
}
