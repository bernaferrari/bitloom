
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

describe("mem-bit and alu-or I/O scaffolds", () => {
  it("seeds place no free logic", () => {
    for (const k of ["mem-bit", "alu-or"]) {
      const b = block(k);
      expect(b, k).toMatch(/C-INPUT/);
      expect(b, k).not.toMatch(/addWire/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-MUX2/);
      expect(b, k).toMatch(/armPlaceType/);
    }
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
        { id: "q", typeId: "C-OUTPUT", x: 200, y: 40, label: "Q" },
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
        { id: "y", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(r2.ok).toBe(false);
    expect(r2.message || "").toMatch(/ALU-OR|XOR/i);
  });
});
