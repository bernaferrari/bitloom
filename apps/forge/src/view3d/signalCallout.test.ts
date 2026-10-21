import { describe, expect, it } from "vitest";
import { signalCalloutDistance, signalCalloutEdge, signalCalloutPath } from "./signalCallout";

describe("port callout association", () => {
  const box = { x: 80, y: 120, w: 70, h: 22 };

  it("attaches to the nearest label edge rather than drawing through its text", () => {
    expect(signalCalloutEdge({ x: 100, y: 30 }, box)).toEqual({ x: 100, y: 120 });
    expect(signalCalloutEdge({ x: 200, y: 130 }, box)).toEqual({ x: 150, y: 130 });
    expect(signalCalloutEdge({ x: 40, y: 80 }, box)).toEqual({ x: 80, y: 120 });
    expect(signalCalloutPath({ x: 100, y: 30 }, box)).toBe("M100.0,30.0 L100.0,120.0");
  });

  it("leaves adjacent values quiet and ranks valid rows by their actual association length", () => {
    expect(signalCalloutPath({ x: 75, y: 130 }, box)).toBe("");
    expect(signalCalloutPath({ x: 100, y: 130 }, box)).toBe("");
    expect(signalCalloutDistance({ x: 200, y: 130 }, box)).toBe(50);
    expect(signalCalloutDistance({ x: 200, y: 130 }, { ...box, x: 220 })).toBe(20);
  });
});
