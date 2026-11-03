// Serves zod-schemas: proves unwrapNullable yields absent-or-a-value, never an explicit null.
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { unwrapNullable } from "./unwrap-nullable";

const nullableHalf = z.object({
  note: z.string().nullable(),
  initialValue: z.number().nullable(),
  flag: z.boolean().nullable().optional(),
});

const asInput = unwrapNullable(nullableHalf);

describe("unwrapNullable", () => {
  it("accepts a field the caller left out", () => {
    expect(asInput.safeParse({}).success).toBe(true);
  });

  it("rejects an explicit null, on plain and already-optional fields", () => {
    expect(asInput.safeParse({ note: null }).success).toBe(false);
    expect(asInput.safeParse({ flag: null }).success).toBe(false);
  });

  it("keeps every field and its declared type", () => {
    expect(Object.keys(asInput.shape)).toEqual(Object.keys(nullableHalf.shape));
    expect(asInput.safeParse({ initialValue: "x" }).success).toBe(false);
    expect(asInput.parse({ note: "hi" })).toEqual({ note: "hi" });
  });
});
