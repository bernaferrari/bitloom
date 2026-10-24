import { describe, expect, it } from "vitest";
import { chooseCaptionSlot, RectIndex, SegmentIndex, segmentHitsRect } from "./captionPlacement3d";

const below = { x0: 40, y0: 90, x1: 60, y1: 100 };
const above = { x0: 40, y0: 20, x1: 60, y1: 30 };

describe("gate caption placement", () => {
  it("clips segments against the box", () => {
    expect(segmentHitsRect({ x: 0, y: 95 }, { x: 200, y: 95 }, below)).toBe(true);
    expect(segmentHitsRect({ x: 0, y: 80 }, { x: 200, y: 80 }, below)).toBe(false);
    expect(segmentHitsRect({ x: 0, y: 80 }, { x: 100, y: 110 }, below)).toBe(true);
    expect(segmentHitsRect({ x: 50, y: 0 }, { x: 50, y: 10 }, below)).toBe(false);
  });

  it("keeps the 2D spot under the part when no cable crosses it", () => {
    const wires = new SegmentIndex([[{ x: 0, y: 25 }, { x: 200, y: 25 }]]);
    expect(chooseCaptionSlot(below, above, wires)).toEqual({ side: "below", backed: false });
  });

  it("moves the word above when a cable runs under the part", () => {
    const wires = new SegmentIndex([[{ x: 0, y: 140 }, { x: 0, y: 95 }, { x: 300, y: 95 }]]);
    expect(chooseCaptionSlot(below, above, wires)).toEqual({ side: "above", backed: false });
  });

  it("backs the word on paper when both sides are crossed", () => {
    const wires = new SegmentIndex([
      [{ x: 0, y: 95 }, { x: 300, y: 95 }],
      [{ x: 0, y: 25 }, { x: 300, y: 25 }],
      [{ x: 50, y: 0 }, { x: 50, y: 40 }],
    ]);
    expect(chooseCaptionSlot(below, above, wires)).toEqual({ side: "below", backed: true });
  });

  it("treats another part on the spot as blocked, but not the gate itself", () => {
    const wires = new SegmentIndex([[{ x: 0, y: 95 }, { x: 300, y: 95 }]]);
    const parts = new RectIndex([{ id: "led", x0: 30, y0: 0, x1: 70, y1: 28 }]);
    expect(chooseCaptionSlot(below, above, wires, parts, "gate")).toEqual({ side: "below", backed: true });
    expect(chooseCaptionSlot(below, above, wires, parts, "led")).toEqual({ side: "above", backed: false });
  });
});
