import { describe, expect, it } from "vitest";
import { snapStraight } from "./wireGuides";

describe("snapStraight", () => {
  const anchors = [{ from: { x: 10, y: 4 }, to: { x: 2, y: 7 } }];
  it("takes the partner's row when one cell away, and draws the guide between the pins", () => {
    expect(snapStraight(anchors, 3, 2)).toEqual({ dy: 3, guide: { x0: 2, x1: 13, y: 7 } });
    expect(snapStraight(anchors, 0, 3).dy).toBe(3);
  });
  it("leaves moves further away untouched", () => {
    expect(snapStraight(anchors, 0, 6)).toEqual({ dy: 6, guide: null });
  });
  it("never snaps to a row that whole-cell moves cannot reach", () => {
    expect(snapStraight([{ from: { x: 0, y: 1.5 }, to: { x: 5, y: 3 } }], 0, 1)).toEqual({ dy: 1, guide: null });
  });
});
