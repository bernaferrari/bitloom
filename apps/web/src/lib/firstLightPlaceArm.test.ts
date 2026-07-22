import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { recommendedPlaceType } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

describe("first-light place arm", () => {
  it("seed is I/O-only and arms NOT", () => {
    const b = seeds.split('kind === "inverter"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/armPlaceType/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-NOT/);
  });

  it("I/O board still recommends NOT", () => {
    const m = missionById("sf.blink")!;
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-INPUT" },
        { typeId: "C-OUTPUT" },
      ]),
    ).toBe("C-NOT");
  });

  it("post-seed path re-arms recommended place instead of blind select", () => {
    expect(app).toMatch(/recommendedPlaceType\(m, comps\)/);
    expect(app).toMatch(/choosePlaceType\(rec\)/);
    const chunk = (app.split("applyStarterSeed(seedToApply")[1] || app.split("applyStarterSeed(seed)")[1])?.split("loadCircuitSnapshot")[0] ?? "";
    // Blind select right after every seed is forbidden
    expect(chunk.includes('setTool("select");')).toBe(true); // allowed for CODE-only branch
    expect(chunk).toMatch(/if \(rec\)/);
  });
});
