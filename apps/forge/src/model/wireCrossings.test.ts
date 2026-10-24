import { describe, expect, it } from "vitest";
import { bridgePolyline, crossingLift, crossingSpans, roundWirePolyline } from "./wireCrossings";

const line = [{ x: 0, y: 20 }, { x: 100, y: 20 }];
describe("continuous crossing bridges", () => {
  it("lifts at the exact crossing and rejoins the same logical footprint", () => {
    const spans = crossingSpans(line, [{ x: 40, y: 20 }], 6);
    const points = bridgePolyline(line, spans, 5.5);
    expect(points[0]).toEqual({ ...line[0], lift: 0 });
    expect(points.at(-1)).toEqual({ ...line[1], lift: 0 });
    expect(points.find((p) => p.x === 40)?.lift).toBe(5.5);
    expect(points.every((p) => p.y === 20)).toBe(true);
    expect(crossingLift(spans[0]!, 34)).toBe(0);
    expect(crossingLift(spans[0]!, 37)).toBeCloseTo(.5);
  });
  it("groups close crossings into one fully raised deck", () => {
    const spans = crossingSpans(line, [{ x: 40, y: 20 }, { x: 42, y: 20 }, { x: 49, y: 20 }], 6);
    expect(spans).toEqual([{ x0: 34, x1: 55, y: 20, riseEnd: 40, fallStart: 49 }]);
    for (const x of [40, 42, 45, 49]) expect(crossingLift(spans[0]!, x)).toBe(1);
    const points = bridgePolyline(line, spans, 5.5);
    expect(points.filter((p) => p.x >= 40 && p.x <= 49).every((p) => p.lift === 5.5)).toBe(true);
  });
  it("keeps reverse direction and separates distant crossings", () => {
    const points = bridgePolyline([...line].reverse(), crossingSpans(line, [{ x: 20, y: 20 }, { x: 80, y: 20 }], 6), 5.5);
    expect(points[0]!.x).toBe(100);
    expect(points.at(-1)!.x).toBe(0);
    expect(points.every((p, i) => i === 0 || p.x <= points[i - 1]!.x)).toBe(true);
    expect(points.filter((p) => p.lift === 5.5).map((p) => p.x)).toEqual([80, 20]);
  });
  it("preserves a fractional crossing immediately before a rounded corner", () => {
    const hops = [{ x: 49, y: 20 }];
    const rounded = roundWirePolyline([{ x: 0, y: 20 }, { x: 50, y: 20 }, { x: 50, y: 60 }], hops, 6);
    const spans = crossingSpans(rounded, hops, 6);
    expect(spans).toHaveLength(1);
    // The ramp down shortens to fit before the bend instead of stepping straight down.
    expect(spans[0]!.x1).toBeGreaterThan(49);
    expect(spans[0]!.x1).toBeLessThanOrEqual(49.5);
    expect(bridgePolyline(rounded, spans, 5.5).find((p) => p.x === 49)?.lift).toBe(5.5);
  });
  it("does not move endpoints, duplicate crossings or unaffected bends", () => {
    const hops = [{ x: 40, y: 20 }, { x: 40, y: 20 }, { x: 0, y: 20 }, { x: 100, y: 20 }, { x: 40, y: 21 }];
    expect(crossingSpans(line, hops, 6)).toHaveLength(1);
    const rounded = roundWirePolyline([{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 50, y: 50 }], [], 6);
    expect(rounded).toContainEqual({ x: 44, y: 0 });
    expect(rounded).toContainEqual({ x: 50, y: 6 });
    expect(crossingSpans([], [], 6)).toEqual([]);
    expect(bridgePolyline([], [], 5.5)).toEqual([]);
  });
});
