
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.cmp-gt I/O scaffold", () => {
  it("seed is I/O only", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "cmp-gt"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/C-INPUT/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-AND/);
    expect(block).not.toMatch(/addWire/);
  });

  it("sequences NOT then AND", () => {
    const m = missionById("sf.cmp-gt")!;
    expect(buildScaffoldHint(m)).toMatch(/greater|NOT B/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" }])).toBe("C-AND");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 20, label: "Y" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/GT|NOT/i);
  });
});
