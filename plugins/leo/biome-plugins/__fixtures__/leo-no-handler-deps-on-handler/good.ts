interface IGoalsRepository { find(id: string): unknown }
type UpdateGoalDeps = { repository: IGoalsRepository; clock: () => Date };
type CommandResult = { command: string };
export type { UpdateGoalDeps, CommandResult };
