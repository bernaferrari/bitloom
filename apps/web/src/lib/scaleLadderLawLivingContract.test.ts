import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { scaleRungCopy } from "./scaleCopy";
import { SCALE_LADDER } from "./scaleLadder";

describe("scale ladder MIT fantasies lead with Law/Lei on Living Device", () => {
  it("EN ladder and PT overlays keep Living Device honesty across rungs", () => {
    expect(SCALE_LADDER.length).toBeGreaterThanOrEqual(8);
    for (const r of SCALE_LADDER) {
      expect(r.fantasy, r.id).toMatch(/^Law:/);
      expect(r.fantasy, r.id).toMatch(/Living Device/);
      const pt = scaleRungCopy(r.id, "pt-BR", r);
      expect(pt.fantasy, r.id).toMatch(/^Lei:/);
      expect(pt.fantasy, r.id).toMatch(/Dispositivo Vivo/);
    }
    const core = SCALE_LADDER.find((r) => r.id === "core")!;
    expect(core.fantasy).toMatch(/pipeline|single-cycle|CPI|hazard/i);
    expect(core.efficiencyLabel).toMatch(/CPI/);
    const src = readFileSync(join(__dirname, "scaleCopy.ts"), "utf8");
    expect(src).toMatch(/vazão|Throughput/);
    expect(src).toMatch(/interconexão|interconnect/);
  });
});
