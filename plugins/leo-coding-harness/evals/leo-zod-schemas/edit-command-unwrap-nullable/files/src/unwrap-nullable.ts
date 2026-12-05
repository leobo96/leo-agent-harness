import { z } from "zod";

export function unwrapNullable(schema: z.ZodObject<z.ZodRawShape>) {
  const shape: z.ZodRawShape = {};
  for (const [key, field] of Object.entries(schema.shape)) {
    shape[key] = field instanceof z.ZodNullable ? field.unwrap().optional() : field.optional();
  }
  return z.object(shape);
}
