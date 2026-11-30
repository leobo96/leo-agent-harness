export class RegisterUserCommandHandler {
  constructor(private readonly deps: { users: { save(user: { id: string; email: string }): Promise<void> } }) {}

  async execute(command: { id: string; email: string }): Promise<void> {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(command.email)) throw new Error("Invalid email");
    await this.deps.users.save({ id: command.id, email: command.email.toLowerCase() });
  }
}
