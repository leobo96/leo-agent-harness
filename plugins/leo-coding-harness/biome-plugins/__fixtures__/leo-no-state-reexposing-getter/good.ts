export class A {
  #items: string[] = [];
  get count() {
    return this.#items.length;
  }
  get first() {
    return this.#items[0] ?? "";
  }
}
export class B {
  #state = { total: 0 };
  get doubled() {
    return this.#state.total * 2;
  }
}
export class C {
  items: string[] = [];
  get firstItem() {
    return this.items[0];
  }
  get label() {
    return this.name;
  }
  name = "x";
}
