import { describe, expect, it } from "vitest";
import { syncMissionsToUnlocks, isUnlocked } from "./unlocks";

describe("unlock sync uses merged completions", () => {
  it("studio mount and clear pass merged campaign+mission ids before next toasts", () => {
    const u = syncMissionsToUnlocks({ crystallized: ["palette-basics"] }, ["sf.and"]);
    expect(isUnlocked("mission-half-add", u)).toBe(true);
  });
});
