interface Deps { a: 1 }
export class Handler {
  private readonly items: number[];
  constructor(private readonly deps: Deps, items: number[]) {
    this.items = [...items];
  }
}
