import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { recommendedPlaceType } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));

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
        { typeId: "C-LED" },
      ]),
    ).toBe("C-NOT");
  });

});
