import { describe, expect, it } from "vitest";
import { wireHandleNudgeTarget } from "./wireHandleNudge";

describe("wireHandleNudgeTarget", () => {
  const horizontal = {
    x: 10,
    y: 4,
    segmentIndex: 0,
    points: [
      { x: 0, y: 4 },
      { x: 20, y: 4 },
    ],
  };

  it("nudges a horizontal segment only on the vertical axis", () => {
    expect(wireHandleNudgeTarget(horizontal, "ArrowUp", 2)).toEqual({ x: 10, y: 2 });
    expect(wireHandleNudgeTarget(horizontal, "ArrowLeft", 2)).toBeNull();
  });

  it("nudges a vertical segment only on the horizontal axis", () => {
    const vertical = {
      x: 4,
      y: 10,
      segmentIndex: 0,
      points: [
        { x: 4, y: 0 },
        { x: 4, y: 20 },
      ],
    };
    expect(wireHandleNudgeTarget(vertical, "ArrowRight", 5)).toEqual({ x: 9, y: 10 });
    expect(wireHandleNudgeTarget(vertical, "ArrowDown", 5)).toBeNull();
  });
});
