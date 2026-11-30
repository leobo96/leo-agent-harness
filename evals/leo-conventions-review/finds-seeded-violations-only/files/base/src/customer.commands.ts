import { z } from "zod";

export const renameCustomerSchema = z.object({ name: z.string() });
