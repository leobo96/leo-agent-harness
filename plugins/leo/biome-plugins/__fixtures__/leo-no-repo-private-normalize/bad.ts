export class GoalsDynamoRepo {
  async find(id: string) { return this.normalize({ id }); }
  private normalize(row: { id: string }) { return row; }
  private async healLegacy(row: { id: string }) { return row; }
}
