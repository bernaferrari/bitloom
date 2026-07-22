import { describe, expect, it } from "vitest";
import { buildRingSnap, seedRing } from "./ringCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("ring coach i18n", () => {
  it("pt-BR blurbs teach one-hot rotate vs UART shift", () => {
    const ring = buildRingSnap({ mode: "ring", q: seedRing(3), locale: "pt-BR" });
    expect(ring.title).toMatch(/anel|Ring|3/i);
    expect(ring.oneHot).toBe(true);
    expect(ring.blurb.toLowerCase()).toMatch(/token|q0|one-hot|borda/);
    const dead = buildRingSnap({ mode: "ring", q: [0, 0, 0], locale: "pt-BR" });
    expect(dead.blurb.toLowerCase()).toMatch(/zero-hot|morreu|reseed|reseme/);
    const sh = buildRingSnap({ mode: "shift", q: [0, 0, 0], si: 1, locale: "pt-BR" });
    expect(sh.title).toMatch(/shift|serial/i);
    expect(sh.blurb.toLowerCase()).toMatch(/si=|cadeia|chain|q0/);
    const en = buildRingSnap({ mode: "ring", q: seedRing(3), locale: "en" });
    expect(en.blurb).toMatch(/Token on Q|one-hot/i);
  });

  it("dock passes locale into ring builder", () => {
    expect(dock).toMatch(/buildRingSnap\(\{[\s\S]*?locale:\s*localeId\(\)/);
  });
});
