import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("sf.alu-bit I/O scaffold", () => {
  it("seed is I/O only", () => {
    expect(seedForMissionId("sf.alu-bit")).toBe("alu-bit");
    const m = missionById("sf.alu-bit")!;
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" }])).toBe("C-MUX2");
  });

  it("sequences XOR then MUX2", () => {
    const m = missionById("sf.alu-bit")!;
    expect(buildScaffoldHint(m)).toMatch(/XOR|MUX/i);
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" }])).toBe("C-MUX2");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "op", typeId: "C-INPUT", x: 0, y: 80, label: "OP" },
      { id: "y", typeId: "C-LED", x: 200, y: 40, label: "Y" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/XOR|MUX/i);
  });
});
