declare class CreateGoalCommand {}
declare class ListGoalsQueryHandler {}
type UpdateGoalDeps = { create: CreateGoalCommand; readonly clock: () => Date };
interface ShowGoalDeps { list: ListGoalsQueryHandler }
export type { UpdateGoalDeps, ShowGoalDeps };
