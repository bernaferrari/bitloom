import { describe, expect, it, vi } from "vitest";
import { bodyExplanationVisible, SelectionBoundsAccumulator, SelectionBoundsReporter } from "./selectionBounds";

describe("production selection bounds", () => {
  it("unions geometry and label rectangles without accepting invalid projections", () => {
    const bounds = new SelectionBoundsAccumulator();
    expect(bounds.value).toBeNull();
    bounds.include(20, 30, 40, 20); bounds.include(5, 50, 30, 15); bounds.include(Infinity, 0);
    expect(bounds.value).toEqual({ x: 5, y: 30, w: 55, h: 35 });
    bounds.reset(); expect(bounds.value).toBeNull();
  });
  it("publishes rounded changes once and never leaks a mutable projection into React state", () => {
    const reporter = new SelectionBoundsReporter(), callback = vi.fn();
    const bounds = { x: 10.2, y: 20.2, w: 30.2, h: 40.2 };
    reporter.publish(bounds, callback);
    for (let frame = 0; frame < 120; frame++) reporter.publish({ ...bounds, x: 10.25 }, callback);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback.mock.calls[0]![0]).toEqual({ x: 10, y: 20, w: 31, h: 41 });
    bounds.x = 11.2; reporter.publish(bounds, callback);
    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback.mock.calls[0]![0].x).toBe(10);
    reporter.publish(null, callback); reporter.publish(null, callback);
    expect(callback).toHaveBeenCalledTimes(3);
  });
  it("restores explanatory hover when the actual Inspector no longer explains that component", () => {
    expect(bodyExplanationVisible("gate", ["gate"])).toBe(false);
    expect(bodyExplanationVisible("gate", ["other"])).toBe(true);
    expect(bodyExplanationVisible("gate", [])).toBe(true);
    expect(bodyExplanationVisible("gate")).toBe(true);
  });
});
