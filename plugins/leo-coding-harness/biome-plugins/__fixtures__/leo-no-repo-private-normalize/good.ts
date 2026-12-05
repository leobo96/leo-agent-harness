export class GoalsDynamoRepo {
  async find(id: string) { return { id }; }
  private buildKey(id: string) { return id; }
}
export class Sanitizer {
  private normalize(row: { id: string }) { return row; }
  normalizeRow(row: { id: string }) { return this.normalize(row); }
}
