export class Item {
  rotateToken() {
    return crypto.randomUUID();
  }
  pickSlot() {
    return Math.random();
  }
}
