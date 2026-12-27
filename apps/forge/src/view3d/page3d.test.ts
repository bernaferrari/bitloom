import { describe, expect, it } from "vitest";
import { CABLE_Y, CONDUCTOR_THICKNESS } from "./conductor3d";
import { PAGE_Y, pageBounds } from "./page3d";

describe("the page under a circuit", () => {
  it("lies below every resting cable", () => {
    expect(PAGE_Y).toBeLessThan(CABLE_Y - CONDUCTOR_THICKNESS / 2);
  });

  it("measures the used area with three grid units of room, whichever way the corners are given", () => {
    const used = { x0: -25, y0: -12, x1: 24, y1: 17 };
    expect(pageBounds({ x0: -22, y0: -9, x1: 21, y1: 14 })).toEqual(used);
    expect(pageBounds({ x0: 21, y0: 14, x1: -22, y1: -9 })).toEqual(used);
  });

  it("collapses an empty circuit to a small finite area at the origin", () => {
    expect(pageBounds({ x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity })).toEqual({ x0: -3, y0: -3, x1: 3, y1: 3 });
  });
});
