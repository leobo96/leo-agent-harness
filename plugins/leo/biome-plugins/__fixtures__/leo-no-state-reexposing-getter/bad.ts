export class A {
  #items: string[] = [];
  get items() {
    return this.#items;
  }
}
export class B {
  #state = { total: 0 };
  get total() {
    return this.#state.total;
  }
}
export class C {
  private _items: string[] = [];
  get items() {
    return this._items;
  }
}
