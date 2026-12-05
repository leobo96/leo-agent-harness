export class Item {
  static create(id?: string) {
    return new Item(id ?? crypto.randomUUID());
  }
  constructor(readonly id: string) {}
  rotateToken(token: string) {
    return token;
  }
}
