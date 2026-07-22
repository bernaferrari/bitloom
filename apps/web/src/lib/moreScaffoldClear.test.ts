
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

describe("rom-lut / rv-decode / setup-live I/O scaffolds", () => {
  it("seeds place no free logic", () => {
    for (const k of ["rom-lut", "rv-decode", "setup-live"]) {
      const b = block(k);
      expect(b, k).toMatch(/C-INPUT/);
      expect(b, k).not.toMatch(/addWire/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-XOR/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-MUX2/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    }
  });

  it("structure coaches", () => {
    const rom = missionById("sf.rom-lut")!;
    expect(buildScaffoldHint(rom)).toMatch(/XOR|LUT|ROM/i);
    expect(recommendedPlaceType(rom, [])).toBe("C-XOR");
    const r1 = checkMission(
      rom,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
        { id: "y", typeId: "C-OUTPUT", x: 200, y: 20, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(r1.ok).toBe(false);

    const dec = missionById("sf.rv-decode")!;
    expect(recommendedPlaceType(dec, [])).toBe("C-XOR");
    expect(recommendedPlaceType(dec, [{ typeId: "C-XOR" }])).toBe("C-OR");
    expect(
      recommendedPlaceType(dec, [{ typeId: "C-XOR" }, { typeId: "C-OR" }]),
    ).toBe("C-MUX2");
    const r2 = checkMission(
      dec,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
        { id: "s", typeId: "C-INPUT", x: 0, y: 80, label: "S" },
        { id: "y", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(r2.ok).toBe(false);
    expect(r2.message || "").toMatch(/XOR|OR|MUX/i);

    const su = missionById("sf.setup-live")!;
    expect(recommendedPlaceType(su, [])).toBe("C-REGISTER");
    const r3 = checkMission(
      su,
      [
        { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
        { id: "c", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" },
        { id: "q", typeId: "C-OUTPUT", x: 200, y: 20, label: "Q" },
      ] as never[],
      [] as never[],
    );
    expect(r3.ok).toBe(false);
    expect(r3.message || "").toMatch(/REGISTER/i);
  });
});
