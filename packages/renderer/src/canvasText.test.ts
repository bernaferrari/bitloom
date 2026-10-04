import { describe, expect, it } from "vitest";
import { fitCanvasText, packedWireValueLabel, wireLabelSegment } from "./canvasText";

describe("canvas label layout", () => {
  const measure = (text: string) => Array.from(text).length * 6;
  it("preserves short names and ellipsizes long names without shrinking glyphs", () => {
    expect(fitCanvasText("CLK", 24, measure)).toBe("CLK");
    expect(fitCanvasText("Counter output enable", 42, measure)).toBe("Counte…");
    expect(fitCanvasText("long", 3, measure)).toBe("");
    expect(fitCanvasText("🚀🚀🚀", 12, measure)).toBe("🚀…");
  });
  it("anchors bus labels at the middle of the longest segment, not an endpoint", () => {
    expect(
      wireLabelSegment([
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 20 },
      ]),
    ).toEqual({ x: 50, y: 0, width: 100 });
  });

  it("keeps bus values compact without converting unknown or floating bits to numbers", () => {
    expect(packedWireValueLabel("00000110")).toBe("0x06");
    expect(packedWireValueLabel("1" + "0".repeat(64))).toBe("0x10000000000000000");
    expect(packedWireValueLabel("XXXXXXXX")).toBe("X");
    expect(packedWireValueLabel("ZZZZZZZZ")).toBe("Z");
    expect(packedWireValueLabel("01X101Z1")).toBe("01X1 01Z1");
  });
});
