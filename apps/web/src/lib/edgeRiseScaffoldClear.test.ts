
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.edge-rise I/O scaffold", () => {
  it("seed is I/O only", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "edge-rise"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/C-INPUT/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-AND/);
    expect(block).not.toMatch(/addWire/);
  });

  it("sequences REG→NOT→AND; I/O fails structure", () => {
    const m = missionById("sf.edge-rise")!;
    expect(buildScaffoldHint(m)).toMatch(/REGISTER|Edge/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-NOT");
    expect(
      recommendedPlaceType(m, [{ typeId: "C-REGISTER" }, { typeId: "C-NOT" }]),
    ).toBe("C-AND");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "c", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" },
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 20, label: "Y" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/REGISTER|Edge detect/i);
  });
});
