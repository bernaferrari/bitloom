import { describe, expect, it } from "vitest";
import { offsetPolyline, roundCorners } from "./flowLayer";
import { zoomTier } from "./Canvas2D";

describe("ribbon cable strands", () => {
  it("offsets a strand to the left of travel (on top of a cable running right), mitred at corners", () => {
    const route = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }];
    expect(offsetPolyline(route, -1)).toEqual([{ x: 0, y: -1 }, { x: 11, y: -1 }, { x: 11, y: 10 }]);
    expect(offsetPolyline(route, 1)).toEqual([{ x: 0, y: 1 }, { x: 9, y: 1 }, { x: 9, y: 10 }]);
  });

  it("follows the painted cable's soft corners", () => {
    const pts = roundCorners([{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 20 }], 6);
    expect(pts[0]).toEqual({ x: 0, y: 0 });
    expect(pts.at(-1)).toEqual({ x: 20, y: 20 });
    expect(pts.some((p) => p.x === 20 && p.y === 0)).toBe(false);
  });
});

describe("zoom tiers", () => {
  it("hides small words before they shrink under 10 px on screen", () => {
    // Pin names and plain words are 7 px on the board: at least 1.45× keeps them at 10 px.
    expect(zoomTier(1.45)).toBe("near");
    expect(7 * 1.45).toBeGreaterThanOrEqual(10);
    // Gate names and titles are 8 px: shown from 1.25× (mid) up.
    expect(zoomTier(1.3)).toBe("mid");
    expect(8 * 1.25).toBeGreaterThanOrEqual(10);
    expect(zoomTier(1.0)).toBe("far");
    // Values are 11 px: hidden below 0.9× (overview).
    expect(zoomTier(0.8)).toBe("overview");
  });
});
