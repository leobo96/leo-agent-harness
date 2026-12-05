interface IGoalsRepository { find(id: string): unknown }
export class GoalsRepo implements IGoalsRepository {
  constructor(private readonly db: { get(id: string): unknown }) {}
  find(id: string) { return this.db.get(id); }
}
export class DomainError extends Error {}
