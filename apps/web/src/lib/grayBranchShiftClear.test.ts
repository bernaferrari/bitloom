import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("gray2 / branch-pc / shift2 I/O scaffolds", () => {
  it("seeds place no free logic", () => {
    expect(seedForMissionId("sf.gray2")).toBe("gray2");
    expect(seedForMissionId("sf.branch-pc")).toBe("branch-pc");
    expect(seedForMissionId("sf.shift2")).toBe("shift2");
    expect(recommendedPlaceType(missionById("sf.gray2")!, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(missionById("sf.branch-pc")!, [])).toBe("C-MUX2");
    expect(recommendedPlaceType(missionById("sf.shift2")!, [])).toBe("C-NOT");
  });

  it("structure coaches", () => {
    const g = missionById("sf.gray2")!;
    expect(buildScaffoldHint(g)).toMatch(/Gray/i);
    expect(recommendedPlaceType(g, [])).toBe("C-REGISTER");
    const rg = checkMission(
      g,
      [
        { id: "c", typeId: "C-INPUT", x: 0, y: 0, label: "CLK" },
        { id: "q0", typeId: "C-LED", x: 200, y: 0, label: "Q0" },
        { id: "q1", typeId: "C-LED", x: 200, y: 40, label: "Q1" },
      ] as never[],
      [] as never[],
    );
    expect(rg.ok).toBe(false);
    expect(rg.message || "").toMatch(/Gray2|REGISTER/i);

    const b = missionById("sf.branch-pc")!;
    expect(recommendedPlaceType(b, [])).toBe("C-MUX2");
    const rb = checkMission(
      b,
      [
        { id: "p", typeId: "C-INPUT", x: 0, y: 0, label: "PC4" },
        { id: "t", typeId: "C-INPUT", x: 0, y: 40, label: "TGT" },
        { id: "k", typeId: "C-INPUT", x: 0, y: 80, label: "TAKEN" },
        { id: "n", typeId: "C-LED", x: 200, y: 40, label: "NEXT" },
      ] as never[],
      [] as never[],
    );
    expect(rb.ok).toBe(false);
    expect(rb.message || "").toMatch(/Branch PC|MUX2/i);

    const s = missionById("sf.shift2")!;
    expect(recommendedPlaceType(s, [])).toBe("C-NOT");
    expect(recommendedPlaceType(s, [{ typeId: "C-NOT" }])).toBe("C-AND");
    const rs = checkMission(
      s,
      [
        { id: "a0", typeId: "C-INPUT", x: 0, y: 0, label: "A0" },
        { id: "a1", typeId: "C-INPUT", x: 0, y: 40, label: "A1" },
        { id: "sel", typeId: "C-INPUT", x: 0, y: 80, label: "S" },
        { id: "y0", typeId: "C-LED", x: 200, y: 0, label: "Y0" },
        { id: "y1", typeId: "C-LED", x: 200, y: 40, label: "Y1" },
      ] as never[],
      [] as never[],
    );
    expect(rs.ok).toBe(false);
    expect(rs.message || "").toMatch(/Shift2|NOT/i);
  });
});
