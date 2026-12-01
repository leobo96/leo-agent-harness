export class ChangeEmailCommandHandler {
  constructor(private readonly deps: { users: { find(id: string): Promise<{ id: string; email: string } | undefined>; save(user: { id: string; email: string }): Promise<void> } }) {}

  async execute(command: { userId: string; email: string }): Promise<void> {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(command.email)) throw new Error("Invalid email");
    const user = await this.deps.users.find(command.userId);
    if (user == null) throw new Error("User not found");
    await this.deps.users.save({ ...user, email: command.email.toLowerCase() });
  }
}
