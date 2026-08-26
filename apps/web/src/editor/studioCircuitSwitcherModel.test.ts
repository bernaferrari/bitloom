import { describe, expect, it } from "vitest";
import {
  circuitNameById,
  currentCircuitLabel,
  hierarchySupportTopic,
  parentModuleId,
} from "./studioCircuitSwitcherModel";

describe("studio circuit switcher model", () => {
  it("resolves names, parent module, and hierarchy topic", () => {
    const circuits = [
      { id: "a", name: "Top" },
      { id: "b", name: "Child" },
    ];
    expect(circuitNameById(circuits, "b")).toBe("Child");
    expect(circuitNameById(circuits, "missing")).toBe("missing");
    expect(parentModuleId(["a", "b", "c"], "a")).toBe("b");
    expect(parentModuleId(["a"], "fallback")).toBe("fallback");
    expect(hierarchySupportTopic()).toBe("hierarchy");
    expect(currentCircuitLabel(circuits, "a", "Unused")).toBe("Top");
  });
});
