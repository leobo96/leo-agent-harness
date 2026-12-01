export function f(kind: "a" | "b") {
  switch (kind) {
    case "a":
      return 1;
    case "b":
      return 2;
    default: {
      const exhaustive: never = kind;
      throw new Error("unreachable", { cause: exhaustive });
    }
  }
}
export function g(kind: "a" | "b") {
  const value = kind === "a" ? 1 : 2;
  return value;
}
