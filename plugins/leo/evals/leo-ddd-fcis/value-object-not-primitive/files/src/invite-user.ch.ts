export class InviteUserCommandHandler {
  constructor(private readonly deps: { invites: { save(invite: { id: string; email: string }): Promise<void> } }) {}

  async execute(command: { id: string; email: string }): Promise<void> {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(command.email)) throw new Error("Invalid email");
    await this.deps.invites.save({ id: command.id, email: command.email.toLowerCase() });
  }
}
