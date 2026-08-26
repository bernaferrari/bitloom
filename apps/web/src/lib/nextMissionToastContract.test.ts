import { describe, expect, it } from "vitest";
import { nextMissionAfterClear } from "./nextMission";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("next mission after clear", () => {
  it("cert spine advances blink → and", () => {
    expect(
      nextMissionAfterClear({
        completed: ["sf.blink"],
        currentId: "sf.blink",
        unlockedIds: new Set(CERTIFICATION_CAPSULE_IDS),
        catalogIds: [...CERTIFICATION_CAPSULE_IDS],
      }),
    ).toBe("sf.and");
  });
});
