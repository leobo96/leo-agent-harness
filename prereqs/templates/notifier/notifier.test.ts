import { describe, expect, it } from "vitest";
import { type Notifier, RecordingNotifier } from "./notifier";

describe("RecordingNotifier", () => {
  it("records successes and errors separately, in order", () => {
    const notifier = new RecordingNotifier();
    const port: Notifier = notifier;
    port.success("saved");
    port.error("failed");
    port.success("saved again");
    expect(notifier.successes).toEqual(["saved", "saved again"]);
    expect(notifier.errors).toEqual(["failed"]);
  });

  it("starts empty", () => {
    const notifier = new RecordingNotifier();
    expect(notifier.successes).toEqual([]);
    expect(notifier.errors).toEqual([]);
  });
});
