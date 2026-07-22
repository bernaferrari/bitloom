
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.pri-enc I/O scaffold", () => {
  it("seed is I/O only", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "pri-enc"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/Y1/);
    expect(block).toMatch(/V/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-OR/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-AND/);
    expect(block).not.toMatch(/addWire/);
  });

  it("sequences NOT→AND→OR", () => {
    const m = missionById("sf.pri-enc")!;
    expect(buildScaffoldHint(m)).toMatch(/Y1=A|beats/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" }])).toBe("C-AND");
    expect(
      recommendedPlaceType(m, [{ typeId: "C-NOT" }, { typeId: "C-AND" }]),
    ).toBe("C-OR");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "y1", typeId: "C-OUTPUT", x: 200, y: 0, label: "Y1" },
      { id: "y0", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y0" },
      { id: "v", typeId: "C-OUTPUT", x: 200, y: 80, label: "V" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Priority|NOT/i);
  });
});
