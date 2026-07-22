
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.alu-bit I/O scaffold", () => {
  it("seed is I/O only", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "alu-bit"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/OP/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-MUX2/);
    expect(block).not.toMatch(/addWire/);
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
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/XOR|MUX/i);
  });
});
