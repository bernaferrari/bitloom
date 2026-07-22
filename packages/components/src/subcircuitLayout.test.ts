
import { describe, expect, it } from "vitest";
import { layoutSubcircuitBox, portsFromCircuitComponents } from "./studioExtras";

describe("subcircuit layout", () => {
  it("returns PinDef pins with offsets for I/O ports", () => {
    const ports = portsFromCircuitComponents([
      { typeId: "C-INPUT", label: "A" },
      { typeId: "C-OUTPUT", label: "Y" },
    ]);
    expect(ports).toHaveLength(2);
    const box = layoutSubcircuitBox(ports);
    expect(box.pins).toHaveLength(2);
    expect(box.pins[0]!.id).toBe("a");
    expect(box.pins[0]!.direction).toBe("in");
    expect(box.pins[0]!.offset.x).toBe(0);
    expect(box.pins[1]!.id).toBe("y");
    expect(box.pins[1]!.direction).toBe("out");
    expect(box.pins[1]!.offset.x).toBe(box.width);
    expect(box.width).toBeGreaterThanOrEqual(96);
    expect(box.height).toBeGreaterThanOrEqual(80);
  });
});
