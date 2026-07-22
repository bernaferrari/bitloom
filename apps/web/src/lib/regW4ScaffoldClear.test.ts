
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

describe("reg-w4 I/O scaffold", () => {
  it("seed places no free logic", () => {
    const b = block("reg-w4");
    expect(b).toMatch(/SEL0/);
    expect(b).toMatch(/SEL1/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-MUX2/);
    expect(b).not.toMatch(/addWire/);
    expect(b).toMatch(/armPlaceType/);
  });

  it("structure coach", () => {
    const m = missionById("sf.reg-w4")!;
    expect(buildScaffoldHint(m)).toMatch(/4-slot|RF/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
      ]),
    ).toBe("C-MUX2");
    const r = checkMission(
      m,
      [
        { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
        { id: "s0", typeId: "C-INPUT", x: 0, y: 40, label: "SEL0" },
        { id: "s1", typeId: "C-INPUT", x: 0, y: 80, label: "SEL1" },
        { id: "w", typeId: "C-INPUT", x: 0, y: 120, label: "WE" },
        { id: "c", typeId: "C-INPUT", x: 0, y: 160, label: "CLK" },
        { id: "q", typeId: "C-OUTPUT", x: 200, y: 80, label: "Q" },
      ] as never[],
      [] as never[],
    );
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Reg-w4|REGISTER|MUX/i);
  });
});
