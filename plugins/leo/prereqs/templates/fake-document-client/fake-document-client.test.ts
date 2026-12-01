import { describe, expect, it } from "vitest";
import { fakeDocumentClient } from "./fake-document-client";

describe("fakeDocumentClient", () => {
  it("routes a listed method to the supplied fake", async () => {
    const client = fakeDocumentClient({
      get: async () => ({ Item: { id: "a" } }),
    });
    const result = await client.get({ TableName: "t", Key: { id: "a" } });
    expect(result.Item).toEqual({ id: "a" });
  });

  it("fails an unlisted call instead of reaching AWS", async () => {
    const client = fakeDocumentClient({ get: async () => ({}) });
    await expect(
      client.put({ TableName: "t", Item: { id: "a" } }),
    ).rejects.toThrow("Unexpected DynamoDB call");
  });

  it("fails every call when nothing is listed", async () => {
    const client = fakeDocumentClient({});
    await expect(client.query({ TableName: "t" })).rejects.toThrow(
      "Unexpected DynamoDB call",
    );
  });

  it("hands the fake the arguments the repo passed", async () => {
    const calls: unknown[] = [];
    const client = fakeDocumentClient({
      query: async (input: unknown) => {
        calls.push(input);
        return { Items: [] };
      },
    });
    await client.query({ TableName: "t", KeyConditionExpression: "a = :a" });
    expect(calls).toEqual([{ TableName: "t", KeyConditionExpression: "a = :a" }]);
  });
});
