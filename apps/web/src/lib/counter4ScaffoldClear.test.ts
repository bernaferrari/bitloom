
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.counter4 I/O scaffold", () => {
  it("seed is I/O only", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "counter4"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/Q0/);
    expect(block).toMatch(/Q3/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(block).not.toMatch(/addWire/);
  });

  it("needs four registers before wire arming", () => {
    const m = missionById("sf.counter4")!;
    expect(buildScaffoldHint(m)).toMatch(/Nibble|four regs|counter/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
      ]),
    ).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
        { typeId: "C-REGISTER" },
      ]),
    ).toBe("C-NOT");
    const io = [
      { id: "c", typeId: "C-INPUT", x: 0, y: 0, label: "CLK" },
      { id: "q0", typeId: "C-OUTPUT", x: 200, y: 0, label: "Q0" },
      { id: "q1", typeId: "C-OUTPUT", x: 200, y: 40, label: "Q1" },
      { id: "q2", typeId: "C-OUTPUT", x: 200, y: 80, label: "Q2" },
      { id: "q3", typeId: "C-OUTPUT", x: 200, y: 120, label: "Q3" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/4×REGISTER|4-bit counter/i);
  });
});
