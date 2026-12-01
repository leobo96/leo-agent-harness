export class CreateGoalCommand {
  constructor(private readonly deps: { a: 1 }) {}
  async execute(input: string) { return [this.deps, input]; }
}
export function runnerName(deps: { a: 1 }) { return deps; }
export function run(input: string) { return input; }
