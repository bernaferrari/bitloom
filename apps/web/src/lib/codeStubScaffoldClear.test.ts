
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

function block(kind: string) {
  return src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
}

describe("CODE free-pass stubs", () => {
  it("seeds place CODE stubs that are not free solutions", () => {
    for (const k of ["pla-sop", "mutex-light", "add2", "alu-w4", "add-w4", "alu-w8"]) {
      const b = block(k);
      expect(b, k).toMatch(/C-CODE/);
      // Wires to CODE pins are OK; body must still be a failing stub
      // must not contain full correct solution phrases
      expect(b, k).not.toMatch(/y = \(a and b\) or \(a and c\) or \(b and c\)/);
      expect(b, k).not.toMatch(/safe = t0 or t1 or t2/);
      expect(b, k).not.toMatch(/cout = \(a1 and b1\)/);
      expect(b, k).not.toMatch(/\(a0 xor b0\) if not op/);
      expect(b, k).not.toMatch(/c0 = a0 and b0/);
      // CODE already on board → select+props; I/O-only stubs may arm place
      expect(b, k).toMatch(/armPlaceType|setSelectedIds|setInspectorTab/);
    }
  });

  it("stub boards fail mission check until edited", () => {
    // pla-sop with stub body y=a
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
