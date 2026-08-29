import { describe, expect, it } from "vitest";
import { resolveSemanticConnection, viewportPlacementPoint } from "./semanticCommands";

describe("semantic canvas commands", () => {
  it("resolves stable component ordinals and named pins", () => {
    const components = [
      { pins: [{ id: "y", x: 20, y: 10 }] },
      { pins: [{ id: "a", x: 100, y: 10 }] },
    ];
    expect(
      resolveSemanticConnection(
        components,
        {
          from: { componentIndex: 0, pinId: "y" },
          to: { componentIndex: 1, pinId: "a" },
        },
        (component) => component.pins,
      ),
    ).toEqual([
      { x: 20, y: 10 },
      { x: 100, y: 10 },
    ]);
  });

  it("rejects unknown components and pins", () => {
    expect(
      resolveSemanticConnection(
        [{ pins: [] }],
        {
          from: { componentIndex: 0, pinId: "y" },
          to: { componentIndex: 2, pinId: "a" },
        },
        (component) => component.pins,
      ),
    ).toBeNull();
  });

  it("places at the snapped viewport center and finds the nearest free slot", () => {
    expect(viewportPlacementPoint({ x: 100, y: 100 }, { width: 80, height: 40 }, [], 20)).toEqual({
      x: 60,
      y: 80,
    });
    expect(
      viewportPlacementPoint(
        { x: 100, y: 100 },
        { width: 80, height: 40 },
        [{ x: 60, y: 80, width: 80, height: 40 }],
        20,
      ),
    ).toEqual({ x: -40, y: 80 });
  });

  it("does not overlap wider occupied component bounds", () => {
    const point = viewportPlacementPoint(
      { x: 100, y: 100 },
      { width: 160, height: 80 },
      [{ x: 20, y: 60, width: 160, height: 80 }],
      20,
    );
    expect(point).toEqual({ x: -160, y: 60 });
    expect(point.x + 160 + 20).toBeLessThanOrEqual(20);
  });
});
