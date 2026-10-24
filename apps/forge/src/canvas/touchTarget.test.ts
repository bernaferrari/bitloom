import { describe, expect, it } from "vitest";
import { TOUCH_TARGET_PX, touchPartAt } from "./touchTarget";

const sw = { part: { id: "sw" }, x0: 0, y0: 0, x1: 4, y1: 2 };
const led = { part: { id: "led" }, x0: 10, y0: 0, x1: 12, y1: 2 };

describe("finger-sized parts", () => {
  it("reaches a short switch from just above or below its body", () => {
    // 14 px per unit: the switch is 28 px tall, so a finger 7 px above it still counts.
    expect(touchPartAt([sw, led], { x: 2, y: -0.5 }, 14)).toBe("sw");
    expect(touchPartAt([sw, led], { x: 2, y: 2.5 }, 14)).toBe("sw");
    expect(touchPartAt([sw, led], { x: 2, y: -1 }, 14)).toBeNull();
  });

  it("never grows a part that is already finger-sized", () => {
    expect(touchPartAt([sw], { x: 2, y: -0.2 }, TOUCH_TARGET_PX)).toBeNull();
  });

  it("prefers the closest real body when grown boxes overlap", () => {
    const near = { part: { id: "near" }, x0: 0, y0: 0, x1: 1, y1: 1 };
    const far = { part: { id: "far" }, x0: 1.5, y0: 0, x1: 2.5, y1: 1 };
    expect(touchPartAt([far, near], { x: 1.2, y: 0.5 }, 10)).toBe("near");
  });
});
