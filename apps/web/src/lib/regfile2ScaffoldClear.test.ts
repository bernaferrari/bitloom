import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("regfile2 I/O scaffold", () => {
  it("seed places no free logic", () => {
    const m = missionById("sf.regfile2")!;
    expect(m).toBeTruthy();
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-REGISTER");
  });

  it("structure coach and place sequence", () => {
    const m = missionById("sf.regfile2")!;
    expect(buildScaffoldHint(m)).toMatch(/Two-slot|RF/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }, { typeId: "C-REGISTER" }])).toBe(
      "C-MUX2",
    );
    const r = checkMission(
      m,
      [
        { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
        { id: "s", typeId: "C-INPUT", x: 0, y: 40, label: "SEL" },
        { id: "w", typeId: "C-INPUT", x: 0, y: 80, label: "WE" },
        { id: "c", typeId: "C-INPUT", x: 0, y: 120, label: "CLK" },
        { id: "q", typeId: "C-LED", x: 200, y: 40, label: "Q" },
      ] as never[],
      [] as never[],
    );
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Regfile2|REGISTER/i);
  });
});
