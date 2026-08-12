import { describe, expect, it } from "vitest";
import { P0_CATALOG } from "./catalog";
import { componentSimulationCapability, productionSimulationCapabilityMatrix } from "./capability";

describe("production simulation capability matrix", () => {
  it("classifies every placeable catalog item exactly once", () => {
    const matrix = productionSimulationCapabilityMatrix();
    expect(Object.keys(matrix)).toHaveLength(P0_CATALOG.length);
    expect(Object.values(matrix)).not.toContain("unsupported");
    expect(Object.values(matrix)).toContain("scalar-v1");
    expect(Object.values(matrix)).toContain("packed-v2");
  });

  it("keeps structural-only objects visible without pretending they simulate", () => {
    expect(componentSimulationCapability("C-NOTE")).toBe("structural-only");
    expect(componentSimulationCapability("C-CONTRACT")).toBe("structural-only");
    expect(componentSimulationCapability("C-UNKNOWN")).toBe("unsupported");
  });
});
