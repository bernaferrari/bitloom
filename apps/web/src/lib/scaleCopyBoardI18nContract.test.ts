import { describe, expect, it } from "vitest";
import { scaleRungCopy, scaleRungCoverageIds } from "./scaleCopy";

describe("scaleCopy pt-BR board loanword", () => {
  it("does not keep bare board in PT blurbs", () => {
    for (const id of scaleRungCoverageIds()) {
      const copy = scaleRungCopy(id, "pt-BR", { title: id, fantasy: "x", efficiencyLabel: "y" });
      for (const value of [copy.title, copy.fantasy, copy.efficiencyLabel]) {
        if (/\bboard\b/i.test(value) && !/placa/i.test(value)) {
          throw new Error(`scaleCopy PT value has bare board: ${value}`);
        }
      }
    }
    expect(
      scaleRungCopy("gate", "pt-BR", { title: "Gate", fantasy: "x", efficiencyLabel: "y" }).fantasy,
    ).toMatch(/instrumentos na placa/);
  });
});
