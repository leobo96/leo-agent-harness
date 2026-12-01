export class SendRemindersHandler {
  constructor(private readonly deps: { users: { list(): Promise<{ id: string; email: string }[]> }; mailer: { send(to: string): Promise<void> } }) {}

  async execute(input: { now: string }): Promise<{ failed: string[] }> {
    const failed: string[] = [];
    for (const user of await this.deps.users.list()) {
      try {
        await this.deps.mailer.send(user.email);
      } catch {
        failed.push(user.id);
      }
    }
    return { failed };
  }
}
