import type { z } from "zod";
declare const coverageTypeSchema: unknown;
declare const goalKindSchema: unknown;
export type CoverageType = z.infer<typeof coverageTypeSchema>;
export type GoalKind = z.infer<typeof goalKindSchema>;
