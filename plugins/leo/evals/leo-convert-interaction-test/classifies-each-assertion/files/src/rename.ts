export class RenameCommandHandler {
  constructor(private readonly deps: { accounts: { find(id: string): Promise<{ id: string; name: string } | undefined>; save(a: { id: string; name: string }): Promise<void> }; logger: { info(m: string): void }; mailer: { send(m: { to: string; subject: string }): Promise<void> | void } }) {}
  async execute(c: { id: string; name: string }) {
    const a = await this.deps.accounts.find(c.id);
    if (a == null) throw new Error("Account not found");
    await this.deps.accounts.save({ ...a, name: c.name });
    this.deps.logger.info("renamed " + c.id);
    this.deps.mailer.send({ to: "ops@example.com", subject: "renamed" });
  }
}
