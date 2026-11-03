interface Deps { a: 1 }
export class Handler {
  private readonly deps: Deps;
  constructor(deps: Deps) {
    this.deps = deps;
  }
}
