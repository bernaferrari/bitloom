import { describe, expect, it } from "vitest";
import { createSpatialGesture, spatialKeyAction, spatialWheelFactor } from "./spatialInteraction";

describe("spatial workspace interaction", () => {
  it("distinguishes a real pick from orbit/pan and ignores hover without an active contact", () => {
    const gesture = createSpatialGesture();
    expect(gesture.move(1, { x: 10, y: 10 }, "3d", false)).toBeNull();
    gesture.begin(1, { x: 0, y: 0 }, "mouse", 0);
    expect(gesture.move(1, { x: 2, y: 2 }, "3d", false)).toBeNull();
    expect(gesture.end(1)).toEqual({ x: 2, y: 2 });
    gesture.begin(1, { x: 0, y: 0 }, "mouse", 0);
    expect(gesture.move(1, { x: 20, y: 30 }, "3d", false)).toEqual({ kind: "orbit", dx: 20, dy: 30 });
    expect(gesture.end(1)).toBeNull();
    gesture.begin(2, { x: 0, y: 0 }, "mouse", 2);
    expect(gesture.move(2, { x: 10, y: 0 }, "3d", false)?.kind).toBe("pan");
    expect(gesture.end(2)).toBeNull();
  });

  it("uses two touches to pan and pinch, never picks after lifting either finger", () => {
    const gesture = createSpatialGesture();
    gesture.begin(1, { x: 0, y: 0 }, "touch", 0);
    gesture.begin(2, { x: 100, y: 0 }, "touch", 0);
    expect(gesture.move(2, { x: 200, y: 0 }, "3d", false)).toEqual({ kind: "pan", dx: 50, dy: 0, zoom: 2 });
    expect(gesture.end(2)).toBeNull();
    expect(gesture.move(1, { x: 10, y: 10 }, "3d", false)?.kind).toBe("orbit");
    expect(gesture.end(1)).toBeNull();
    expect(gesture.ids()).toEqual([]);
  });

  it("pans in orthographic or Shift mode and clears cancelled contacts", () => {
    const gesture = createSpatialGesture();
    gesture.begin(1, { x: 0, y: 0 }, "touch", 0);
    expect(gesture.move(1, { x: 30, y: 0 }, "2.5d", false)?.kind).toBe("pan");
    expect(gesture.move(1, { x: 40, y: 0 }, "3d", true)?.kind).toBe("pan");
    gesture.cancel(1);
    expect(gesture.end(1)).toBeNull();
    gesture.begin(2, { x: 0, y: 0 }, "touch", 0);
    gesture.clear();
    expect(gesture.ids()).toEqual([]);
  });

  it("maps keyboard controls without taking browser shortcuts and bounds large wheel events", () => {
    expect(spatialKeyAction("ArrowLeft", "3d", false)).toEqual({ kind: "orbit", dx: -24, dy: 0 });
    expect(spatialKeyAction("W", "2.5d", false)).toEqual({ kind: "pan", dx: 0, dy: -24 });
    expect(spatialKeyAction("ArrowRight", "3d", true)?.kind).toBe("pan");
    expect(spatialKeyAction("f", "3d", false, true)).toBeNull();
    expect(spatialKeyAction("Escape", "3d", false)).toEqual({ kind: "escape" });
    expect(spatialKeyAction("+", "3d", false)).toEqual({ kind: "zoom", factor: 1.15 });
    expect(spatialKeyAction("Tab", "3d", false)).toBeNull();
    expect(spatialWheelFactor(-100, 0)).toBeGreaterThan(1);
    expect(spatialWheelFactor(100, 0)).toBeLessThan(1);
    expect(spatialWheelFactor(1, 1)).toBe(spatialWheelFactor(16, 0));
    expect(spatialWheelFactor(Number.POSITIVE_INFINITY, 0)).toBeLessThan(1);
  });
});
