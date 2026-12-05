import { z } from "zod";

export const orderSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  totalCents: z.number().int(),
  note: z.string().nullable(),
});
export type Order = z.infer<typeof orderSchema>;
