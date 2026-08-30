import { describe, expect, it } from "vitest";
import { canvasGridPlan } from "./canvasGrid";

describe("canvasGridPlan", () => {
  it("keeps the visual grid calm at normal zoom and reveals snap detail only up close", () => {
    expect(canvasGridPlan(10, 1)).toEqual({
      minor: null,
      major: { worldStep: 40, screenStep: 40, opacity: 0.72 },
    });

    expect(canvasGridPlan(10, 2)).toEqual({
      minor: { worldStep: 10, screenStep: 20, opacity: 0.061111111111111116 },
      major: { worldStep: 40, screenStep: 80, opacity: 0.72 },
    });

    expect(canvasGridPlan(10, 4)).toEqual({
      minor: { worldStep: 10, screenStep: 40, opacity: 0.55 },
      major: { worldStep: 40, screenStep: 160, opacity: 0.72 },
    });
  });

  it("removes minor points and promotes major points before they can alias", () => {
    expect(canvasGridPlan(10, 0.5)).toEqual({
      minor: null,
      major: { worldStep: 80, screenStep: 40, opacity: 0.72 },
    });

    expect(canvasGridPlan(10, 0.1)).toEqual({
      minor: null,
      major: { worldStep: 320, screenStep: 32, opacity: 0.72 },
    });
  });

  it("disables invalid visual grids without changing caller-owned snap semantics", () => {
    expect(canvasGridPlan(0, 1)).toBeNull();
    expect(canvasGridPlan(10, 0)).toBeNull();
  });
});
