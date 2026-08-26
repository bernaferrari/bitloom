import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("sf.counter2 I/O scaffold", () => {
  it("seed is I/O only", () => {
    expect(seedForMissionId("sf.counter2")).toBe("counter2");
    const m = missionById("sf.counter2")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-REGISTER");
  });

  it("sequences 2×REG then NOT then XOR", () => {
    const m = missionById("sf.counter2")!;
    expect(buildScaffoldHint(m)).toMatch(/Binary|REGISTER|XOR/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }, { typeId: "C-REGISTER" }])).toBe(
      "C-NOT",
    );
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-NOT" },
      ]),
    ).toBe("C-XOR");
    const io = [
      { id: "c", typeId: "C-INPUT", x: 0, y: 0, label: "CLK" },
      { id: "q0", typeId: "C-LED", x: 200, y: 0, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 200, y: 40, label: "Q1" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/2×REGISTER|counter/i);
  });
});
