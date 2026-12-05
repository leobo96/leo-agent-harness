export interface Repo { list(options: { filter: string }): unknown[]; find(id: string): unknown }
export class DynamoRepo { list(options: { filter: string }) { return [options]; } }
export function listByGoal() { return 1; }
