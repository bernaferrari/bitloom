import { describe, expect, it } from "vitest";
import { seedForMissionId } from "./missionSeed";
import { missionById } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("code-and seed teaches code not gate skin", () => {
  it("labels the C-CODE block CODE", () => {
    expect(seedForMissionId("sf.code-and")).toBe("code-and");
    const m = missionById("sf.code-and")!;
    expect(m).toBeTruthy();
    expect(`${m.title} ${m.goal} ${m.blurb}`).toMatch(/CODE|code|HDL|Y\s*=/i);
    expect(recommendedPlaceType(m, [])).toBeNull();
    expect(recommendedPlaceType(m, [{ typeId: "C-CODE" } as never])).toBeNull();
  });
});
