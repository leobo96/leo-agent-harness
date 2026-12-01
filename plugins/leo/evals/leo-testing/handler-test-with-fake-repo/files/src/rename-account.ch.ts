export type AccountRecord = { id: string; name: string };
export interface IAccountsRepository {
  find(id: string): Promise<AccountRecord | undefined>;
  save(record: AccountRecord): Promise<void>;
}

export class RenameAccountCommandHandler {
  constructor(private readonly deps: { accounts: IAccountsRepository }) {}

  async execute(command: { id: string; name: string }): Promise<void> {
    const record = await this.deps.accounts.find(command.id);
    if (record == null) throw new Error("Account not found");
    await this.deps.accounts.save({ ...record, name: command.name });
  }
}
