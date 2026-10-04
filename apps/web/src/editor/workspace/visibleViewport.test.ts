import { describe, expect, it } from "vitest";
import { visibleCanvasViewport } from "./visibleViewport";

describe("visible canvas fit area", () => {
  function canvas(
    width: number,
    panels: { left: number; right: number; width: number; height: number; top?: number }[],
  ) {
    return {
      getBoundingClientRect: () => ({ left: 0, top: 0, right: width, width, height: 900 }),
      closest: () => ({
        querySelectorAll: () => panels.map((box) => ({ getBoundingClientRect: () => box })),
      }),
    } as unknown as HTMLElement;
  }
  it("excludes the clock and inspector while reserving top and bottom control lanes", () => {
    expect(
      visibleCanvasViewport(
        canvas(1440, [
          { left: 12, right: 300, width: 288, height: 360 },
          { left: 1136, right: 1440, width: 304, height: 810 },
        ]),
      ),
    ).toEqual({ x: 316, y: 72, width: 804, height: 684 });
  });
  it("ignores a rail outside the canvas and avoids negative areas on a phone", () => {
    expect(
      visibleCanvasViewport(canvas(800, [{ left: 800, right: 1104, width: 304, height: 810 }]))
        .width,
    ).toBe(768);
    expect(
      visibleCanvasViewport(canvas(320, [{ left: 12, right: 300, width: 288, height: 360 }])).width,
    ).toBe(288);
  });
  it("uses the full-width region above a low portrait clock panel", () => {
    expect(
      visibleCanvasViewport(
        canvas(800, [{ left: 12, right: 300, width: 288, height: 200, top: 650 }]),
      ),
    ).toEqual({ x: 16, y: 72, width: 768, height: 562 });
  });
  it("uses the taller area beside a low dock on a wide desktop", () => {
    expect(
      visibleCanvasViewport(
        canvas(1440, [{ left: 12, right: 276, width: 264, height: 140, top: 650 }]),
      ),
    ).toEqual({ x: 292, y: 72, width: 1132, height: 684 });
  });
});
