import { z } from "zod";

export const policyBaseSchema = z.object({
  insurer: z.string().min(1),
  premiumCents: z.number().int(),
});
export const policySchema = policyBaseSchema.extend({
  id: z.string(),
  createdAt: z.string(),
});
