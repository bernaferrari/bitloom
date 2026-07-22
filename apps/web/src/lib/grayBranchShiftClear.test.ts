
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

describe("gray2 / branch-pc / shift2 I/O scaffolds", () => {
  it("seeds place no free logic", () => {
    for (const k of ["gray2", "branch-pc", "shift2"]) {
      const b = block(k);
      expect(b, k).toMatch(/C-INPUT/);
      expect(b, k).not.toMatch(/addWire/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-MUX2/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-NOT/);
      expect(b, k).toMatch(/armPlaceType/);
    }
  });

  it("structure coaches", () => {
    const g = missionById("sf.gray2")!;
    expect(buildScaffoldHint(g)).toMatch(/Gray/i);
    expect(recommendedPlaceType(g, [])).toBe("C-REGISTER");
    const rg = checkMission(
      g,
      [
        { id: "c", typeId: "C-INPUT", x: 0, y: 0, label: "CLK" },
        { id: "q0", typeId: "C-OUTPUT", x: 200, y: 0, label: "Q0" },
        { id: "q1", typeId: "C-OUTPUT", x: 200, y: 40, label: "Q1" },
      ] as never[],
      [] as never[],
    );
    expect(rg.ok).toBe(false);
    expect(rg.message || "").toMatch(/Gray2|REGISTER/i);

    const b = missionById("sf.branch-pc")!;
    expect(recommendedPlaceType(b, [])).toBe("C-MUX2");
    const rb = checkMission(
      b,
      [
        { id: "p", typeId: "C-INPUT", x: 0, y: 0, label: "PC4" },
        { id: "t", typeId: "C-INPUT", x: 0, y: 40, label: "TGT" },
        { id: "k", typeId: "C-INPUT", x: 0, y: 80, label: "TAKEN" },
        { id: "n", typeId: "C-OUTPUT", x: 200, y: 40, label: "NEXT" },
      ] as never[],
      [] as never[],
    );
    expect(rb.ok).toBe(false);
    expect(rb.message || "").toMatch(/Branch PC|MUX2/i);

    const s = missionById("sf.shift2")!;
    expect(recommendedPlaceType(s, [])).toBe("C-NOT");
    expect(recommendedPlaceType(s, [{ typeId: "C-NOT" }])).toBe("C-AND");
    const rs = checkMission(
      s,
      [
        { id: "a0", typeId: "C-INPUT", x: 0, y: 0, label: "A0" },
        { id: "a1", typeId: "C-INPUT", x: 0, y: 40, label: "A1" },
        { id: "sel", typeId: "C-INPUT", x: 0, y: 80, label: "S" },
        { id: "y0", typeId: "C-OUTPUT", x: 200, y: 0, label: "Y0" },
        { id: "y1", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y1" },
      ] as never[],
      [] as never[],
    );
    expect(rs.ok).toBe(false);
    expect(rs.message || "").toMatch(/Shift2|NOT/i);
  });
});
