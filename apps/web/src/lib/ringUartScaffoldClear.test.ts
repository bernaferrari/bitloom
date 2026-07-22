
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

describe("ring3 and uart-shift I/O scaffolds", () => {
  it("seeds are I/O only", () => {
    for (const k of ["ring3", "uart-shift"]) {
      const b = block(k);
      expect(b, k).toMatch(/C-INPUT/);
      expect(b, k).toMatch(/Q0/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
      expect(b, k).not.toMatch(/addWire/);
      expect(b, k).toMatch(/armPlaceType/);
    }
  });

  it("needs three registers", () => {
    for (const id of ["sf.ring3", "sf.uart-shift"]) {
      const m = missionById(id)!;
      expect(buildScaffoldHint(m).length).toBeGreaterThan(10);
      expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
      expect(
        recommendedPlaceType(m, [
          { typeId: "C-REGISTER" },
          { typeId: "C-REGISTER" },
        ]),
      ).toBe("C-REGISTER");
      expect(
        recommendedPlaceType(m, [
          { typeId: "C-REGISTER" },
          { typeId: "C-REGISTER" },
          { typeId: "C-REGISTER" },
        ]),
      ).toBeNull();
      const io = [
        { id: "c", typeId: "C-INPUT", x: 0, y: 0, label: id === "sf.uart-shift" ? "SI" : "CLK" },
        ...(id === "sf.uart-shift"
          ? [{ id: "clk", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" }]
          : []),
        { id: "q0", typeId: "C-OUTPUT", x: 200, y: 0, label: "Q0" },
        { id: "q1", typeId: "C-OUTPUT", x: 200, y: 40, label: "Q1" },
        { id: "q2", typeId: "C-OUTPUT", x: 200, y: 80, label: "Q2" },
      ] as never[];
      const r = checkMission(m, io, [] as never[]);
      expect(r.ok, id).toBe(false);
      expect(r.message || "", id).toMatch(/3×REGISTER|Ring3|UART/i);
    }
  });
});
