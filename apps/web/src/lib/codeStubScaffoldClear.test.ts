import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

const STUB_KINDS = [
  ["sf.pla-sop", "pla-sop"],
  ["sf.mutex-light", "mutex-light"],
  ["sf.add2", "add2"],
  ["sf.alu-w4", "alu-w4"],
  ["sf.add-w4", "add-w4"],
  ["sf.alu-w8", "alu-w8"],
] as const;

describe("CODE free-pass stubs", () => {
  it("seeds place CODE stubs that are not free solutions", () => {
    for (const [id, seed] of STUB_KINDS) {
      expect(seedForMissionId(id), id).toBe(seed);
      const m = missionById(id)!;
      expect(m, id).toBeTruthy();
      expect(buildScaffoldHint(m) || recommendedPlaceType(m, []), id).toBeTruthy();
    }
  });

  it("stub boards fail mission check until edited", () => {
    const pla = missionById("sf.pla-sop")!;
    expect(buildScaffoldHint(pla)).toMatch(/Majority/i);
    const plaCode = "def block(a, b, c) -> (y):\n  y = a\n";
    const r1 = checkMission(
      pla,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
        { id: "c", typeId: "C-INPUT", x: 0, y: 80, label: "C" },
        { id: "code", typeId: "C-CODE", x: 100, y: 40, label: "PLA", code: plaCode },
        { id: "y", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(r1.ok).toBe(false);

    const add = missionById("sf.add2")!;
    expect(buildScaffoldHint(add)).toMatch(/2-bit|add/i);
    const addCode = `# ports: in a0, in a1, in b0, in b1, out s0, out s1, out cout
s0 = a0
s1 = a1
cout = 0
`;
    const r2 = checkMission(
      add,
      [
        { id: "a0", typeId: "C-INPUT", x: 0, y: 0, label: "A0" },
        { id: "a1", typeId: "C-INPUT", x: 0, y: 40, label: "A1" },
        { id: "b0", typeId: "C-INPUT", x: 0, y: 80, label: "B0" },
        { id: "b1", typeId: "C-INPUT", x: 0, y: 120, label: "B1" },
        { id: "code", typeId: "C-CODE", x: 100, y: 40, label: "ADD2", code: addCode },
        { id: "s0", typeId: "C-OUTPUT", x: 200, y: 0, label: "S0" },
        { id: "s1", typeId: "C-OUTPUT", x: 200, y: 40, label: "S1" },
        { id: "co", typeId: "C-OUTPUT", x: 200, y: 80, label: "Cout" },
      ] as never[],
      [] as never[],
    );
    expect(r2.ok).toBe(false);

    const mx = missionById("sf.mutex-light")!;
    expect(recommendedPlaceType(mx, [])).toBe("C-CODE");
  });
});
