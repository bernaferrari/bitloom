
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.dec24 I/O scaffold", () => {
  it("seed is I/O only", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "dec24"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/Y0/);
    expect(block).toMatch(/Y3/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-AND/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(block).not.toMatch(/addWire/);
  });

  it("needs 2 NOT + 4 AND", () => {
    const m = missionById("sf.dec24")!;
    expect(buildScaffoldHint(m)).toMatch(/One-hot|Y0/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" }, { typeId: "C-NOT" }])).toBe("C-AND");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "y0", typeId: "C-OUTPUT", x: 200, y: 0, label: "Y0" },
      { id: "y1", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y1" },
      { id: "y2", typeId: "C-OUTPUT", x: 200, y: 80, label: "Y2" },
      { id: "y3", typeId: "C-OUTPUT", x: 200, y: 120, label: "Y3" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/2×NOT|4×AND|decoder/i);
  });
});
