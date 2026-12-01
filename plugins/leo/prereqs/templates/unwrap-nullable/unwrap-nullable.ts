// Serves zod-schemas: ADD command = required half + unwrapNullable(nullable half), never .partial().
import { z } from "zod";

type Peeled<T> =
  T extends z.ZodOptional<infer Inner>
    ? Peeled<Inner>
    : T extends z.ZodNullable<infer Inner>
      ? Peeled<Inner>
      : T;

type Unwrapped<T extends z.ZodRawShape> = {
  [K in keyof T]: z.ZodOptional<Peeled<T[K]>>;
};

function peel(field: z.core.$ZodType): z.core.$ZodType {
  if (field instanceof z.ZodNullable || field instanceof z.ZodOptional) {
    return peel(field.unwrap());
  }
  return field;
}

export function unwrapNullable<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
): z.ZodObject<Unwrapped<T>>;
export function unwrapNullable(schema: z.ZodObject): z.ZodObject {
  return z.object(
    Object.fromEntries(
      Object.entries(schema.shape).map(([key, field]) => [
        key,
        z.optional(peel(field)),
      ]),
    ),
  );
}
