import { describe, expect, it } from "vitest";
import { missionById } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("first-light place arm", () => {
  it("seed is I/O-only and arms NOT", () => {
    expect(seedForMissionId("sf.blink")).toBe("inverter");
    const m = missionById("sf.blink")!;
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
  });

  it("I/O board still recommends NOT", () => {
    const m = missionById("sf.blink")!;
    expect(recommendedPlaceType(m, [{ typeId: "C-INPUT" }, { typeId: "C-LED" }])).toBe("C-NOT");
  });
});
