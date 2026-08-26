import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("reg-w4 I/O scaffold", () => {
  it("seed places no free logic", () => {
    const m = missionById("sf.reg-w4")!;
    expect(m).toBeTruthy();
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(buildScaffoldHint(m)).toMatch(/4-slot|RF/i);
  });

  it("structure coach", () => {
    const m = missionById("sf.reg-w4")!;
    expect(buildScaffoldHint(m)).toMatch(/4-slot|RF/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
      ]),
    ).toBe("C-MUX2");
    const r = checkMission(
      m,
      [
        { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
        { id: "s0", typeId: "C-INPUT", x: 0, y: 40, label: "SEL0" },
        { id: "s1", typeId: "C-INPUT", x: 0, y: 80, label: "SEL1" },
        { id: "w", typeId: "C-INPUT", x: 0, y: 120, label: "WE" },
        { id: "c", typeId: "C-INPUT", x: 0, y: 160, label: "CLK" },
        { id: "q", typeId: "C-OUTPUT", x: 200, y: 80, label: "Q" },
      ] as never[],
      [] as never[],
    );
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Reg-w4|REGISTER|MUX/i);
  });
});
