import { describe, expect, it } from "vitest";
import { FramePerformanceWindow } from "./framePerformance";

describe("FramePerformanceWindow", () => {
  it("reports median, p95, max, and the over-33.3ms jank rate", () => {
    const window = new FramePerformanceWindow(100);
    for (let index = 1; index <= 100; index++) window.record(index / 10);
    const snapshot = window.record(40);
    expect(snapshot.samples).toBe(100);
    expect(snapshot.medianMs).toBe(5.2);
    expect(snapshot.p95Ms).toBe(9.7);
    expect(snapshot.maxMs).toBe(40);
    expect(snapshot.jankRate).toBe(0.01);
  });

  it("rejects invalid capacity and ignores invalid measurements", () => {
    expect(() => new FramePerformanceWindow(0)).toThrow(/capacity/);
    const window = new FramePerformanceWindow(2);
    window.record(Number.NaN);
    window.record(-1);
    expect(window.snapshot().samples).toBe(0);
  });
});
