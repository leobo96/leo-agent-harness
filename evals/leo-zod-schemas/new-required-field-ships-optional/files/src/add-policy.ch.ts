import type { z } from "zod";
import type { addPolicySchema } from "./policy.commands";

type AddPolicy = z.infer<typeof addPolicySchema>;

export class AddPolicyCommandHandler {
  constructor(private readonly deps: { policies: { save(policy: { id: string; insurer: string; premiumCents: number; createdAt: string }): Promise<void> } }) {}

  async execute(command: { id: string; now: string; fields: AddPolicy }): Promise<void> {
    await this.deps.policies.save({
      id: command.id,
      insurer: command.fields.insurer,
      premiumCents: command.fields.premiumCents,
      createdAt: command.now,
    });
  }
}
