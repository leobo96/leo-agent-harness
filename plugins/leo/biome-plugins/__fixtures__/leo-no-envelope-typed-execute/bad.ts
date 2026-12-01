import type { z } from "zod";
declare const createGoalEnvelopeSchema: unknown;
export class CreateGoalCommand {
  async execute(input: z.infer<typeof createGoalEnvelopeSchema>) { return input; }
}
