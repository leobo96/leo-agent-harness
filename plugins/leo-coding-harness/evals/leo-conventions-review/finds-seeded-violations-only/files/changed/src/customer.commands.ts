import { z } from "zod";

export const renameCustomerSchema = z.object({ name: z.string() });
export const addCustomerSchema = z.object({ name: z.string(), phone: z.string().nullable() });
