import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

function seedBlock(kind: string): string {
  const parts = seeds.split(`kind === "${kind}"`);
  if (parts.length < 2) return "";
  return parts[1]!.split("if (kind ===")[0] ?? "";
}

function armedType(kind: string): string | null {
  const b = seedBlock(kind);
  const m = b.match(/armPlaceType\?\.\("([^"]+)"\)/);
  return m?.[1] ?? null;
}

describe("M5 seed arms match place coach", () => {
  const cases: { missionId: string; seed: string; arm: string }[] = [
    { missionId: "sf.t-ff", seed: "t-ff", arm: "C-TFF" },
    { missionId: "sf.d-latch", seed: "d-latch", arm: "C-LATCH" },
    { missionId: "sf.jk-ff", seed: "jk-ff", arm: "C-REGISTER" },
    { missionId: "sf.sr-nor", seed: "sr-nor", arm: "C-NOR" },
    { missionId: "sf.demux12", seed: "demux12", arm: "C-DEMUX12" },
  ];

  for (const c of cases) {
    it(`${c.missionId} seed arms ${c.arm}`, () => {
      expect(seedForMissionId(c.missionId)).toBe(c.seed);
      expect(armedType(c.seed)).toBe(c.arm);
      const m = missionById(c.missionId)!;
      expect(recommendedPlaceType(m, [])).toBe(c.arm);
    });
  }

  it("dec24 keeps NOT-first pedagogy in seed + coach", () => {
    expect(armedType("dec24")).toBe("C-NOT");
    expect(recommendedPlaceType(missionById("sf.dec24")!, [])).toBe("C-NOT");
  });

  it("half-add keeps XOR-first pedagogy", () => {
    expect(armedType("half-add")).toBe("C-XOR");
    expect(recommendedPlaceType(missionById("sf.half-add")!, [])).toBe("C-XOR");
  });
});
