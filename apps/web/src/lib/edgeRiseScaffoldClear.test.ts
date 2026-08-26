import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType, scaffoldMissingTaughtGate } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("sf.edge-rise I/O scaffold", () => {
  it("seed is I/O only", () => {
    expect(seedForMissionId("sf.edge-rise")).toBe("edge-rise");
    const m = missionById("sf.edge-rise")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(
      scaffoldMissingTaughtGate(m, [
        { typeId: "C-INPUT" },
        { typeId: "C-INPUT" },
        { typeId: "C-LED" },
      ]),
    ).toBe(true);
  });

  it("sequences REG→NOT→AND; I/O fails structure", () => {
    const m = missionById("sf.edge-rise")!;
    expect(buildScaffoldHint(m)).toMatch(/REGISTER|Edge/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }, { typeId: "C-NOT" }])).toBe("C-AND");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "c", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" },
      { id: "y", typeId: "C-LED", x: 200, y: 20, label: "Y" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/REGISTER|Edge detect/i);
  });
});
