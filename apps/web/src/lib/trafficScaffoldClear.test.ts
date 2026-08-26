import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.traffic I/O scaffold", () => {
  it("seed is I/O only", () => {
    const m = missionById("sf.traffic")!;
    expect(m).toBeTruthy();
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(buildScaffoldHint(m)).toMatch(/G=|Decode|NOT/i);
  });

  it("needs 2 NOT + 2 AND; sequences NOT then AND", () => {
    const m = missionById("sf.traffic")!;
    expect(buildScaffoldHint(m)).toMatch(/G=|Decode|NOT/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" }, { typeId: "C-NOT" }])).toBe("C-AND");
    const io = [
      { id: "q0", typeId: "C-INPUT", x: 0, y: 0, label: "Q0" },
      { id: "q1", typeId: "C-INPUT", x: 0, y: 40, label: "Q1" },
      { id: "g", typeId: "C-OUTPUT", x: 200, y: 0, label: "G" },
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y" },
      { id: "r", typeId: "C-OUTPUT", x: 200, y: 80, label: "R" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/2×NOT|Traffic decode/i);
  });
});
