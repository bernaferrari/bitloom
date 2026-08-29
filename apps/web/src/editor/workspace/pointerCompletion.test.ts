import { describe, expect, it } from "vitest";
import { beginMarqueeGesture, updateMarqueeGesture } from "../gestures/state";
import { completeMarqueeGesture } from "./pointerCompletion";

const size = () => ({ w: 20, h: 20 });

describe("completeMarqueeGesture", () => {
  it("replaces selection with components and wires inside the marquee", () => {
    let gesture = beginMarqueeGesture({ x: 0, y: 0 }, false);
    gesture = updateMarqueeGesture(gesture, { x: 100, y: 60 });
    expect(
      completeMarqueeGesture(
        gesture,
        [
          { id: "a", x: 10, y: 10 },
          { id: "outside", x: 200, y: 200 },
        ],
        [{ id: "w", points: [0, 30, 80, 30] }],
        { componentIds: ["old"], wireIds: [] },
        size,
      ),
    ).toEqual({
      selection: { componentIds: ["a"], wireIds: ["w"] },
      hitComponentCount: 1,
      hitWireCount: 1,
      additive: false,
    });
  });

  it("preserves existing selection for an additive marquee", () => {
    let gesture = beginMarqueeGesture({ x: 0, y: 0 }, true);
    gesture = updateMarqueeGesture(gesture, { x: 40, y: 40 });
    expect(
      completeMarqueeGesture(
        gesture,
        [{ id: "a", x: 10, y: 10 }],
        [],
        { componentIds: ["old"], wireIds: [] },
        size,
      )?.selection,
    ).toEqual({ componentIds: ["old", "a"], wireIds: [] });
  });

  it("ignores non-marquee gestures", () => {
    expect(
      completeMarqueeGesture(
        { kind: "pan", screenStart: { x: 0, y: 0 }, cameraStart: { x: 0, y: 0, zoom: 1 } },
        [],
        [],
        { componentIds: [], wireIds: [] },
        size,
      ),
    ).toBeNull();
  });
});
