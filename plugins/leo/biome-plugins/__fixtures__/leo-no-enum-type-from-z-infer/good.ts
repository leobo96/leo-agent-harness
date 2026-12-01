import type { z } from "zod";
declare const profileSchema: unknown;
export const coverageTypes = ["a", "b"] as const;
export type CoverageType = (typeof coverageTypes)[number];
export type Profile = z.infer<typeof profileSchema>;
