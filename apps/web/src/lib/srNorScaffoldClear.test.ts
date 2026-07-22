
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType, scaffoldMissingTaughtGate } from "./firstHour";

describe("sf.sr-nor I/O scaffold", () => {
  it("seed is I/O only — no free cross-coupled NORs", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "sr-nor"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/C-INPUT/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-NOR/);
    expect(block).not.toMatch(/addWire/);
    expect(block).toMatch(/armPlaceType/);
  });

  it("structure fails without two NORs; recommends NOR", () => {
    const m = missionById("sf.sr-nor")!;
    expect(buildScaffoldHint(m)).toMatch(/NOR/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOR" }])).toBe("C-NOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOR" }, { typeId: "C-NOR" }])).toBeNull();
    const io = [
      { id: "s", typeId: "C-INPUT", x: 0, y: 0, label: "S" },
      { id: "r", typeId: "C-INPUT", x: 0, y: 40, label: "R" },
      { id: "q", typeId: "C-OUTPUT", x: 200, y: 20, label: "Q" },
    ] as never[];
    expect(scaffoldMissingTaughtGate(m, io)).toBe(true);
    const fail = checkMission(m, io, [] as never[]);
    expect(fail.ok).toBe(false);
    expect(fail.message || "").toMatch(/two|NOR/i);
  });
});
