import type { z } from "zod";
declare const createGoalEnvelopeSchema: unknown;
export interface CreateGoalInput { name: string }
export class CreateGoalCommand {
  async execute(input: CreateGoalInput) { return input; }
  parse(raw: z.infer<typeof createGoalEnvelopeSchema>) { return raw; }
}
