import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("sf.jk-ff I/O scaffold", () => {
  it("seed is I/O only", () => {
    expect(seedForMissionId("sf.jk-ff")).toBe("jk-ff");
    const m = missionById("sf.jk-ff")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
  });

  it("sequences REG→NOT→AND→OR; I/O fails structure", () => {
    const m = missionById("sf.jk-ff")!;
    expect(buildScaffoldHint(m)).toMatch(/JK|REGISTER/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-NOT");
    expect(
      recommendedPlaceType(m, [{ typeId: "C-REGISTER" }, { typeId: "C-NOT" }, { typeId: "C-NOT" }]),
    ).toBe("C-AND");
    const io = [
      { id: "j", typeId: "C-INPUT", x: 0, y: 0, label: "J" },
      { id: "k", typeId: "C-INPUT", x: 0, y: 40, label: "K" },
      { id: "c", typeId: "C-INPUT", x: 0, y: 80, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 200, y: 40, label: "Q" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/JK|REGISTER/i);
  });
});
