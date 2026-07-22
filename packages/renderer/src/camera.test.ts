import { describe, expect, it } from "vitest";
import { createCamera, screenToWorld, snapToGrid, worldToScreen } from "./camera";

describe("camera", () => {
  it("round-trips screen and world at zoom 2", () => {
    const cam = createCamera({ x: 10, y: 20, zoom: 2 });
    const world = screenToWorld(cam, { x: 40, y: 60 });
    expect(world).toEqual({ x: 30, y: 50 });
    expect(worldToScreen(cam, world)).toEqual({ x: 40, y: 60 });
  });

  it("snaps to grid", () => {
    expect(snapToGrid({ x: 13, y: 18 }, 10)).toEqual({ x: 10, y: 20 });
  });
});
