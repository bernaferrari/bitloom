import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";

const here = dirname(fileURLToPath(import.meta.url));
const curriculum = readFileSync(join(here, "./foundryCurriculum.ts"), "utf8");
const ids = [...curriculum.matchAll(/id:\s*"(sf\.[^"]+)"/g)].map((m) => m[1]!);

describe("mission tip coverage", () => {
  it("every foundry mission has a stuck tip", () => {
    expect(ids.length).toBeGreaterThan(50);
    const missing: string[] = [];
    for (const id of ids) {
      if (!notTipForMission(id)) missing.push(id);
    }
    expect(missing, missing.join(", ")).toEqual([]);
  });

  it("delay / ROM / decode / seq-10 tips land", () => {
    expect(notTipForMission("sf.timing-delay")!.truth).toMatch(/tcd|tpd|X|contam/i);
    expect(notTipForMission("sf.rom-lut")!.goal).toMatch(/Address|truth|LUT|ROM/i);
    expect(notTipForMission("sf.rv-decode")!.place).toMatch(/S |XOR|OR|funct|lane/i);
    expect(notTipForMission("sf.seq-10")!.goal).toMatch(/10|pattern|sequence|Remember/i);
  });
});
