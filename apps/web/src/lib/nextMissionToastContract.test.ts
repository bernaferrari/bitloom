
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { nextMissionAfterClear } from "./nextMission";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dockSrc = readFileSync(join(here, "../editor/MissionDock.tsx"), "utf8");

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

  it("UI toast + dock CTAs", () => {
    expect(appSrc).toMatch(/data-mission-cleared-toast/);
    expect(appSrc).toMatch(/MISSION CLEARED|status\.missionCleared/);
    expect(appSrc).toMatch(/data-next-mission/);
    expect(appSrc).toMatch(/goNextMission/);
    expect(dockSrc).toMatch(/data-next-mission/);
    expect(dockSrc).toMatch(/data-review-circuit/);
  });
});
