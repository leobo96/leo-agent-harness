import { describe, expect, it } from "vitest";
import { createLazySecret } from "./get-secret-lazy";

describe("createLazySecret", () => {
  it("fetches once for repeated calls", async () => {
    let fetches = 0;
    const getSecret = createLazySecret(async () => {
      fetches += 1;
      return "s3cret";
    });
    await expect(getSecret()).resolves.toBe("s3cret");
    await expect(getSecret()).resolves.toBe("s3cret");
    expect(fetches).toBe(1);
  });

  it("shares one in-flight fetch between concurrent callers", async () => {
    let fetches = 0;
    const getSecret = createLazySecret(async () => {
      fetches += 1;
      await new Promise((resolve) => setTimeout(resolve, 10));
      return "s3cret";
    });
    const results = await Promise.all([getSecret(), getSecret(), getSecret()]);
    expect(results).toEqual(["s3cret", "s3cret", "s3cret"]);
    expect(fetches).toBe(1);
  });

  it("does not fetch before the first call", () => {
    let fetches = 0;
    createLazySecret(async () => {
      fetches += 1;
      return "x";
    });
    expect(fetches).toBe(0);
  });

  it("retries after a failed fetch instead of caching the rejection", async () => {
    let fetches = 0;
    const getSecret = createLazySecret(async () => {
      fetches += 1;
      if (fetches === 1) throw new Error("ssm down");
      return "s3cret";
    });
    await expect(getSecret()).rejects.toThrow("ssm down");
    await expect(getSecret()).resolves.toBe("s3cret");
    await expect(getSecret()).resolves.toBe("s3cret");
    expect(fetches).toBe(2);
  });

  it("keeps secrets independent", async () => {
    const first = createLazySecret(async () => "a");
    const second = createLazySecret(async () => "b");
    expect([await first(), await second()]).toEqual(["a", "b"]);
  });
});
