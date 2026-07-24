
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachToastCopy } from "./coachToastCopy";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

describe("starter seed status i18n", () => {
  it("routes setStatus through coachToastCopy and covers pt-BR", () => {
    expect(seeds).not.toMatch(/setStatus\("[^"]+"\)/);
    expect(seeds).toMatch(/coachToastCopy\(/);
    const msgs = [...seeds.matchAll(/coachToastCopy\("([^"]+)"/g)].map((m) => m[1]!);
    expect(msgs.length).toBeGreaterThan(20);
    for (const m of msgs) {
      const pt = coachToastCopy(m, "pt-BR");
      expect(pt.length, m).toBeGreaterThan(3);
      // must not fall back to identical English for lab coaching strings
      expect(pt, m).not.toBe(m);
    }
    expect(coachToastCopy("Blank board", "pt-BR")).toMatch(/branco|Placa|Dispositivo/i);
  });
});
