import { describe, expect, it } from "vitest";
import { rerouteOrthogonalSegment, validateConnection, wireSegmentHandles } from "./connection";

describe("wiring connection contract", () => {
  const output = { componentId: "source", pinId: "y", direction: "out", width: 1 } as const;

  it("normalizes either drawing direction and reports typed failures", () => {
    const input = { componentId: "target", pinId: "a", direction: "in", width: 1 } as const;
    expect(validateConnection(output, input)).toMatchObject({
      valid: true,
      width: 1,
      driver: output,
      receiver: input,
    });
    expect(validateConnection(input, output)).toMatchObject({
      valid: true,
      width: 1,
      driver: output,
      receiver: input,
    });
    expect(validateConnection(output, { ...output, componentId: "other" })).toMatchObject({
      valid: false,
      code: "multiple-drivers",
    });
    expect(validateConnection(input, { ...input, componentId: "other" })).toMatchObject({
      valid: false,
      code: "no-driver",
    });
    expect(validateConnection({ ...output, width: 4 }, input)).toMatchObject({
      valid: false,
      code: "width-mismatch",
      params: { sourceWidth: 4, targetWidth: 1 },
    });
  });

  it("reroutes orthogonal segments and exposes stable midpoint handles", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 80 },
    ];
    expect(rerouteOrthogonalSegment(points, 0, { x: 30, y: 40 })).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 40 },
      { x: 100, y: 40 },
      { x: 100, y: 80 },
    ]);
    expect(wireSegmentHandles(points)).toEqual([
      { x: 50, y: 0, segmentIndex: 0 },
      { x: 100, y: 40, segmentIndex: 1 },
    ]);
    expect(rerouteOrthogonalSegment(points, 9, { x: 0, y: 0 })).toEqual(points);
  });

  it("reroutes vertical segments without moving either endpoint", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 0, y: 80 },
      { x: 60, y: 80 },
    ];
    const rerouted = rerouteOrthogonalSegment(points, 0, { x: 24, y: 32 });
    expect(rerouted[0]).toEqual(points[0]);
    expect(rerouted.at(-1)).toEqual(points.at(-1));
    expect(rerouted).toEqual([
      { x: 0, y: 0 },
      { x: 24, y: 0 },
      { x: 24, y: 80 },
      { x: 60, y: 80 },
    ]);
  });

  it("preserves endpoints when rerouting the final segment", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 40, y: 0 },
      { x: 40, y: 60 },
    ];
    const rerouted = rerouteOrthogonalSegment(points, 1, { x: 72, y: 20 });
    expect(rerouted[0]).toEqual({ x: 0, y: 0 });
    expect(rerouted.at(-1)).toEqual({ x: 40, y: 60 });
    expect(rerouted).toEqual([
      { x: 0, y: 0 },
      { x: 72, y: 0 },
      { x: 72, y: 60 },
      { x: 40, y: 60 },
    ]);
  });
});
