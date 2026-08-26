import { describe, expect, it } from "vitest";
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
    const accelerator = scaleRungCopy("accelerator", "pt-BR", {
      title: "Accelerator",
      fantasy: "x",
      efficiencyLabel: "Throughput",
    });
    const machine = scaleRungCopy("machine", "pt-BR", {
      title: "Machine",
      fantasy: "x",
      efficiencyLabel: "interconnect",
    });
    expect(accelerator.efficiencyLabel).toMatch(/vazão|Throughput/);
    expect(machine.efficiencyLabel).toMatch(/interconexão|interconnect/);
  });
});
