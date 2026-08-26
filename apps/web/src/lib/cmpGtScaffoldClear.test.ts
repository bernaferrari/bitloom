import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("sf.cmp-gt I/O scaffold", () => {
  it("seed is I/O only", () => {
    expect(seedForMissionId("sf.cmp-gt")).toBe("cmp-gt");
    const m = missionById("sf.cmp-gt")!;
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" }])).toBe("C-AND");
  });

  it("sequences NOT then AND", () => {
    const m = missionById("sf.cmp-gt")!;
    expect(buildScaffoldHint(m)).toMatch(/greater|NOT B/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" }])).toBe("C-AND");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "y", typeId: "C-LED", x: 200, y: 20, label: "Y" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/GT|NOT/i);
  });
});
