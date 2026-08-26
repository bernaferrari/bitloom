import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("mem-bit and alu-or I/O scaffolds", () => {
  it("seeds place no free logic", () => {
    expect(seedForMissionId("sf.mem-bit")).toBe("mem-bit");
    expect(seedForMissionId("sf.alu-or")).toBe("alu-or");
    expect(recommendedPlaceType(missionById("sf.mem-bit")!, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(missionById("sf.alu-or")!, [])).toBe("C-XOR");
  });

  it("structure coaches", () => {
    const mem = missionById("sf.mem-bit")!;
    expect(buildScaffoldHint(mem)).toMatch(/Write-enable|WE/i);
    expect(recommendedPlaceType(mem, [])).toBe("C-REGISTER");
    const r1 = checkMission(
      mem,
      [
        { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
        { id: "w", typeId: "C-INPUT", x: 0, y: 40, label: "WE" },
        { id: "c", typeId: "C-INPUT", x: 0, y: 80, label: "CLK" },
        { id: "q", typeId: "C-LED", x: 200, y: 40, label: "Q" },
      ] as never[],
      [] as never[],
    );
    expect(r1.ok).toBe(false);
    expect(r1.message || "").toMatch(/Mem bit|REGISTER/i);

    const alu = missionById("sf.alu-or")!;
    expect(recommendedPlaceType(alu, [])).toBe("C-XOR");
    expect(recommendedPlaceType(alu, [{ typeId: "C-XOR" }])).toBe("C-OR");
    const r2 = checkMission(
      alu,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
        { id: "op", typeId: "C-INPUT", x: 0, y: 80, label: "OP" },
        { id: "y", typeId: "C-LED", x: 200, y: 40, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(r2.ok).toBe(false);
    expect(r2.message || "").toMatch(/ALU-OR|XOR/i);
  });
});
