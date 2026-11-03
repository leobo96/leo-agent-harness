export interface Repo { list_by_user(id: string): unknown[] }
export class DynamoRepo { list_by_status(status: string) { return [status]; } }
export function list_by_goal() { return 1; }
