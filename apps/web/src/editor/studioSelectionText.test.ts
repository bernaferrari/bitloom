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
});
