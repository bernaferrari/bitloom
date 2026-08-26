import { describe, expect, it } from "vitest";
import { layoutSubcircuitBox, portsFromCircuitComponents } from "@signal-foundry/components";

describe("subcircuit pin geometry contract", () => {
  it("layout returns pins; app maps box.pins for C-SUBCIRCUIT", () => {
    const box = layoutSubcircuitBox(
      portsFromCircuitComponents([
        { typeId: "C-INPUT", label: "A" },
        { typeId: "C-OUTPUT", label: "Y" },
      ]),
    );
    expect(box.pins.length).toBeGreaterThanOrEqual(2);
    expect(box.pins[0]!.offset).toEqual({ x: 0, y: expect.any(Number) });
    expect(box.pins[1]!.offset.x).toBe(box.width);
  });
});
