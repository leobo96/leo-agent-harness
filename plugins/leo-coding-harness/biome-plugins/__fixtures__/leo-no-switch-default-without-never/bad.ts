export function f(kind: "a" | "b") {
  switch (kind) {
    case "a":
      return 1;
    default:
      return 2;
  }
}
export function g(kind: "a" | "b") {
  switch (kind) {
    case "a":
      return 1;
    case "b":
      return 2;
    default:
      throw new Error("unreachable");
  }
}
