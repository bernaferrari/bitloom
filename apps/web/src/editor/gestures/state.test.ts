import { describe, expect, it } from "vitest";
import {
  beginMarqueeGesture,
  beginMoveGesture,
  beginWireSegmentGesture,
  beginPanGesture,
  cameraForPanGesture,
  updateMarqueeGesture,
} from "./state";

describe("pointer gesture state", () => {
  it("tracks additive marquee movement without mutating its start", () => {
    const started = beginMarqueeGesture({ x: 10, y: 20 }, true);
    expect(updateMarqueeGesture(started, { x: 30, y: 5 })).toEqual({
      kind: "marquee",
      start: { x: 10, y: 20 },
      current: { x: 30, y: 5 },
      additive: true,
    });
  });

  it("converts screen pan distance to world distance at the starting zoom", () => {
    const gesture = beginPanGesture({ x: 100, y: 80 }, { x: -20, y: 10, zoom: 2 });
    expect(cameraForPanGesture(gesture, { x: 140, y: 60 })).toEqual({ x: -40, y: 20, zoom: 2 });
  });

  it("copies move membership and starting positions", () => {
    const ids = ["a"];
    const starts = { a: { x: 1, y: 2 } };
    const gesture = beginMoveGesture(ids, { x: 3, y: 4 }, starts);
    ids.push("b");
    starts.a = { x: 9, y: 9 };
    expect(gesture).toEqual({
      kind: "move",
      ids: ["a"],
      origin: { x: 3, y: 4 },
      starts: { a: { x: 1, y: 2 } },
    });
  });

  it("snapshots a wire segment reroute gesture", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 40, y: 0 },
    ];
    const gesture = beginWireSegmentGesture("wire", 0, points);
    points[0]!.x = 99;
    expect(gesture).toEqual({
      kind: "wire-segment",
      wireId: "wire",
      segmentIndex: 0,
      points: [
        { x: 0, y: 0 },
        { x: 40, y: 0 },
      ],
    });
  });
});
