import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("sf.counter4 I/O scaffold", () => {
  it("seed is I/O only", () => {
    expect(seedForMissionId("sf.counter4")).toBe("counter4");
    const m = missionById("sf.counter4")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
      ]),
    ).toBe("C-REGISTER");
  });

  it("needs four registers before wire arming", () => {
    const m = missionById("sf.counter4")!;
    expect(buildScaffoldHint(m)).toMatch(/Nibble|four regs|counter/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
      ]),
    ).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
      ]),
    ).toBe("C-NOT");
    const io = [
      { id: "c", typeId: "C-INPUT", x: 0, y: 0, label: "CLK" },
      { id: "q0", typeId: "C-LED", x: 200, y: 0, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 200, y: 40, label: "Q1" },
      { id: "q2", typeId: "C-LED", x: 200, y: 80, label: "Q2" },
      { id: "q3", typeId: "C-LED", x: 200, y: 120, label: "Q3" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/4×REGISTER|4-bit counter/i);
  });
});
