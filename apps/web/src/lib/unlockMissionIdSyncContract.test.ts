import { describe, expect, it } from "vitest";
import { loadUnlocks, syncMissionsToUnlocks, isUnlocked } from "./unlocks";

describe("unlock mission id sync", () => {
  it("crystallizes from sf.* completed mission ids", () => {
    const base = { crystallized: ["palette-basics"] };
    const afterBlink = syncMissionsToUnlocks(base, ["sf.blink"]);
    expect(isUnlocked("mission-and", afterBlink)).toBe(true);
    expect(isUnlocked("blueprints", afterBlink)).toBe(true);
    expect(isUnlocked("mission-half-add", afterBlink)).toBe(false);

    const afterAnd = syncMissionsToUnlocks(afterBlink, ["sf.blink", "sf.and"]);
    expect(isUnlocked("mission-half-add", afterAnd)).toBe(true);

    // legacy bare ids still work
    const legacy = syncMissionsToUnlocks(base, ["blink", "and-gate"]);
    expect(isUnlocked("mission-and", legacy)).toBe(true);
    expect(isUnlocked("mission-half-add", legacy)).toBe(true);
    expect(isUnlocked("blueprints", legacy)).toBe(true);
  });
});
