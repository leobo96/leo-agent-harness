import { z } from "zod";

export const customerRequiredSchema = z.object({
  name: z.string().min(1),
});
export const customerClearableSchema = z.object({
  phone: z.string().nullable(),
});
export const customerStatedSchema = z.object({
  birthday: z.string().nullable(),
});
export const customerNullableSchema = z.object({
  ...customerClearableSchema.shape,
  ...customerStatedSchema.shape,
});
