export const limit = 1;
export function bump() {
  let local = 0;
  local += 1;
  return local;
}
export class Holder {
  read() {
    let inner = 1;
    return inner;
  }
}
