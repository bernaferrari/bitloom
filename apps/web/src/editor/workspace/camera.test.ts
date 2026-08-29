import { describe, expect, it } from "vitest";
import { centerCameraOnBounds, fitCameraToBounds } from "./camera";

describe("workspace camera", () => {
  it("fits bounds within a padded viewport and caps zoom", () => {
    expect(
      fitCameraToBounds(
        { x: 100, y: 50, w: 200, h: 100 },
        { width: 1000, height: 600 },
        { padding: 50, minimumSpan: 40, minZoom: 0.25, maxZoom: 4 },
      ),
    ).toEqual({ x: 75, y: 25, zoom: 4 });
  });

  it("uses a minimum world span for point-sized bounds", () => {
    const camera = fitCameraToBounds(
      { x: 20, y: 30, w: 0, h: 0 },
      { width: 100, height: 100 },
      { padding: 10, minimumSpan: 40, minZoom: 0.25, maxZoom: 4 },
    );
    expect(camera).toEqual({ x: -5, y: 5, zoom: 2 });
  });

  it("centers without changing the requested zoom", () => {
    expect(
      centerCameraOnBounds({ x: 40, y: 60, w: 20, h: 40 }, { width: 200, height: 100 }, 2),
    ).toEqual({ x: 0, y: 55, zoom: 2 });
  });
});
