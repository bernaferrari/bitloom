import { describe, expect, it } from "vitest";
import { createPlacementPlan } from "./placement";

describe("pointer placement plan", () => {
  it("assigns stable labels and executable code defaults", () => {
    expect(
      createPlacementPlan({
        typeId: "C-INPUT",
        components: [{ typeId: "C-INPUT" }],
        layerId: "L0",
        noteLabel: "Note",
      }).options.label,
    ).toBe("B");
    const code = createPlacementPlan({
      typeId: "C-CODE",
      components: [],
      layerId: "L0",
      noteLabel: "Note",
    });
    expect(code.options.label).toBe("block");
    expect(code.options.code).toContain("def block");
  });

  it("preserves armed module identity before falling back to another circuit", () => {
    const armed = createPlacementPlan({
      typeId: "C-SUBCIRCUIT",
      components: [],
      layerId: "L0",
      noteLabel: "Note",
      armedModule: { ref: "chip", name: "Adder" },
      otherCircuit: { id: "other", name: "Other" },
    });
    expect(armed.options).toMatchObject({ refCircuitId: "chip", label: "Adder" });
    const fallback = createPlacementPlan({
      typeId: "C-SUBCIRCUIT",
      components: [],
      layerId: "L0",
      noteLabel: "Note",
      otherCircuit: { id: "other", name: "Other" },
    });
    expect(fallback.options).toMatchObject({ refCircuitId: "other", label: "Other" });
  });

  it("fails closed when a subcircuit has no target", () => {
    expect(
      createPlacementPlan({
        typeId: "C-SUBCIRCUIT",
        components: [],
        layerId: "L0",
        noteLabel: "Note",
      }).error,
    ).toBe("create-circuit-first");
  });
});
