import { describe, expect, it } from "vitest";
import { pathCopy, difficultyCopy, pathCopyCoverageIds } from "./pathCopy";
import { scaleRungCopy, scaleMaturityCopy } from "./scaleCopy";

describe("path + scale PT overlays avoid bare EN craft/single-cycle", () => {
  it("logic_only and riscv path chrome", () => {
    const logic = pathCopy("logic_only", "pt-BR", { title: "Logic craft", blurb: "x" });
    expect(logic.title).toMatch(/Ofício lógico/i);
    expect(logic.title).not.toMatch(/Logic craft/i);
    const rv = pathCopy("riscv", "pt-BR", { title: "RISC-V", blurb: "x" });
    expect(rv.blurb).toMatch(/ciclo único/i);
    expect(rv.blurb).not.toMatch(/Single-cycle/i);
    const hard = difficultyCopy("hardline", "pt-BR", { title: "Hardline", blurb: "x" });
    expect(hard.title).toMatch(/Linha dura/i);
    expect(pathCopyCoverageIds()).toContain("logic_only");
  });

  it("core scale rung + maturity", () => {
    const core = scaleRungCopy("core", "pt-BR", {
      title: "Core",
      fantasy: "x",
      efficiencyLabel: "y",
    });
    expect(core.fantasy).toMatch(/ciclo único/i);
    expect(core.fantasy).not.toMatch(/single-cycle/i);
    expect(core.efficiencyLabel).toMatch(/riscos/i);
    expect(core.efficiencyLabel).not.toMatch(/\bhazards\b/i);
    expect(scaleMaturityCopy("stub", "pt-BR")).toMatch(/esqueleto/i);
    // EN base path still Logic craft when locale en
    expect(pathCopy("logic_only", "en", { title: "Logic craft", blurb: "stay" }).title).toBe(
      "Logic craft",
    );
  });
});
