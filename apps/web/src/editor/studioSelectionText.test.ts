import { describe, expect, it } from "vitest";
import { formatSelectionText, pinConnectedToWire } from "./studioSelectionText";

describe("studio selection text", () => {
  it("formats selected parts and wires", () => {
    expect(
      formatSelectionText(
        [{ typeId: "C-AND", id: "a", x: 8, y: 16, rotation: 90, label: "AND" }],
        [{ id: "w1", points: [0, 0, 8, 0] }],
      ),
    ).toBe('# circuit-studio selection\nC-AND a @8,16 r90 "AND"\nWIRE w1 0,0,8,0');
  });

  it("detects a pin sitting on a wire endpoint", () => {
    expect(pinConnectedToWire({ x: 8, y: 0 }, [{ points: [0, 0, 8, 0] }])).toBe(true);
    expect(pinConnectedToWire({ x: 4, y: 4 }, [{ points: [0, 0, 8, 0] }])).toBe(false);
  });

  it("uses endpoint identity when another wire overlaps the pin", () => {
    const pin = { x: 8, y: 0, compId: "target", pinId: "d" };
    const wire = {
      points: [0, 0, 8, 0],
      end: { componentId: "other", pinId: "d" },
    };
    expect(pinConnectedToWire(pin, [wire])).toBe(false);
    expect(pinConnectedToWire(pin, [{ ...wire, end: { componentId: "target", pinId: "d" } }])).toBe(true);
  });

  it("keeps a referenced pin connected after its persisted route geometry is stale", () => {
    expect(pinConnectedToWire({ x: 80, y: 40, compId: "target", pinId: "d" }, [{
      points: [0, 0, 8, 0],
      end: { componentId: "target", pinId: "d" },
    }])).toBe(true);
  });
});
