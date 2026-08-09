
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { nextMissionAfterClear } from "./nextMission";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));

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
