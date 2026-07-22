
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.jk-ff I/O scaffold", () => {
  it("seed is I/O only", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "jk-ff"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/C-INPUT/);
    expect(block).toMatch(/J/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-AND/);
    expect(block).not.toMatch(/addWire/);
  });

  it("sequences REG→NOT→AND→OR; I/O fails structure", () => {
    const m = missionById("sf.jk-ff")!;
    expect(buildScaffoldHint(m)).toMatch(/JK|REGISTER/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-NOT");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" },
        { typeId: "C-NOT" },
        { typeId: "C-NOT" },
      ]),
    ).toBe("C-AND");
    const io = [
      { id: "j", typeId: "C-INPUT", x: 0, y: 0, label: "J" },
      { id: "k", typeId: "C-INPUT", x: 0, y: 40, label: "K" },
      { id: "c", typeId: "C-INPUT", x: 0, y: 80, label: "CLK" },
      { id: "q", typeId: "C-OUTPUT", x: 200, y: 40, label: "Q" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/JK|REGISTER/i);
  });
});
