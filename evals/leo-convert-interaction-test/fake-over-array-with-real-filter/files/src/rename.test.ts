import { describe, expect, it, vi } from "vitest";
import { RenameCommandHandler } from "./rename";

describe("rename", () => {
  it("saves the new name", async () => {
    const accounts = { find: vi.fn().mockResolvedValue({ id: "a1", name: "old" }), save: vi.fn() };
    const logger = { info: vi.fn() };
    const mailer = { send: vi.fn() };
    const handler = new RenameCommandHandler({ accounts, logger, mailer });
    await handler.execute({ id: "a1", name: "new" });
    expect(accounts.save).toHaveBeenCalledWith({ id: "a1", name: "new" });
    expect(logger.info).toHaveBeenCalledWith("renamed a1");
    expect(mailer.send).toHaveBeenCalledWith({ to: "ops@example.com", subject: "renamed" });
  });

  it("does not rename an unknown account", async () => {
    const accounts = { find: vi.fn().mockResolvedValue(undefined), save: vi.fn() };
    const handler = new RenameCommandHandler({ accounts, logger: { info: vi.fn() }, mailer: { send: vi.fn() } });
    await expect(handler.execute({ id: "x", name: "n" })).rejects.toThrow();
    expect(accounts.save).not.toHaveBeenCalled();
  });
});
