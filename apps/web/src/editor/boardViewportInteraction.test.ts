import { describe, expect, it } from "vitest";
import {
  createSpatialCamera,
  createSpatialProjector,
  spatialRayPlanePoint,
  spatialScreenRay,
} from "@signal-foundry/renderer/spatial";
import {
  BoardPointerGestures,
  zoomBoardCameraAt,
  type BoardPointer,
} from "./boardViewportInteraction";
const pointer = (patch: Partial<BoardPointer> = {}): BoardPointer => ({
  id: 1,
  button: 0,
  x: 100,
  y: 100,
  mode: "2d",
  ...patch,
});

describe("physical board pointer intent", () => {
  it("allows tap jitter and preserves the exact pressed pad and net", () => {
    const gestures = new BoardPointerGestures();
    gestures.begin(pointer({ padId: "U1:3", netId: "clock" }));
    expect(gestures.move(1, { x: 103, y: 102 })).toBeNull();
    expect(gestures.end(1)).toMatchObject({ padId: "U1:3", netId: "clock" });
  });
  it("starts a drag with its complete displacement and never turns it into a click", () => {
    const gestures = new BoardPointerGestures();
    gestures.begin(pointer());
    expect(gestures.move(1, { x: 104, y: 100 })).toBeNull();
    expect(gestures.move(1, { x: 108, y: 103 })).toEqual({ pan: true, dx: 8, dy: 3, zoom: 1 });
    expect(gestures.move(1, { x: 110, y: 105 })).toEqual({ pan: true, dx: 2, dy: 2, zoom: 1 });
    expect(gestures.end(1)).toBeNull();
  });
  it.each(["shift", "alt", "ctrl", "meta"] as const)(
    "never routes a %s modified click",
    (modifier) => {
      const gestures = new BoardPointerGestures();
      gestures.begin(pointer({ [modifier]: true }));
      expect(gestures.end(1)).toBeNull();
    },
  );
  it("orbits with one primary pointer in 3D and pans with Shift or a secondary button", () => {
    for (const patch of [{}, { shift: true }, { button: 1 }]) {
      const gestures = new BoardPointerGestures();
      gestures.begin(pointer({ ...patch, mode: "3d" }));
      expect(gestures.move(1, { x: 110, y: 100 })?.pan).toBe(
        !!("shift" in patch || "button" in patch),
      );
      expect(gestures.end(1)).toBeNull();
    }
  });
  it("pinches around the two-finger center and suppresses both releases including the remaining finger", () => {
    const gestures = new BoardPointerGestures();
    gestures.begin(pointer({ mode: "3d" }));
    gestures.begin(pointer({ id: 2, x: 200, mode: "3d" }));
    expect(gestures.move(2, { x: 220, y: 100 })).toEqual({
      pan: true,
      dx: 10,
      dy: 0,
      zoom: 1.2,
      anchor: { x: 160, y: 100 },
    });
    expect(gestures.end(2)).toBeNull();
    expect(gestures.move(1, { x: 110, y: 100 })).toEqual({ pan: true, dx: 10, dy: 0, zoom: 1 });
    expect(gestures.end(1)).toBeNull();
    gestures.begin(pointer());
    expect(gestures.end(1)).not.toBeNull();
  });
  it("ignores an unrelated pointer release without losing the real pending click", () => {
    const gestures = new BoardPointerGestures();
    gestures.begin(pointer());
    expect(gestures.end(42)).toBeNull();
    expect(gestures.active).toBe(true);
    expect(gestures.end(1)).not.toBeNull();
  });
  it("wheel gestures, lost capture, context changes and Escape cannot leave a click armed", () => {
    const gestures = new BoardPointerGestures();
    gestures.begin(pointer());
    gestures.suppressClick();
    expect(gestures.end(1)).toBeNull();
    gestures.begin(pointer());
    gestures.cancel();
    expect(gestures.move(1, { x: 120, y: 120 })).toBeNull();
    expect(gestures.end(1)).toBeNull();
    expect(gestures.active).toBe(false);
  });
});

describe("physical board zoom anchor", () => {
  const viewport = { width: 900, height: 650 },
    at = { x: 675, y: 260 };
  it.each(["orthographic", "perspective"] as const)(
    "keeps the active-plane point under the pointer in %s",
    (projection) => {
      const camera = { ...createSpatialCamera(projection), target: { x: 150, y: 100, z: 30 } };
      const point = spatialRayPlanePoint(spatialScreenRay(camera, viewport, at), 25)!;
      const next = zoomBoardCameraAt(camera, viewport, at, 25, 1.4);
      const projected = createSpatialProjector(next, viewport)(point);
      expect(projected.x).toBeCloseTo(at.x);
      expect(projected.y).toBeCloseTo(at.y);
      expect(camera.target).toEqual({ x: 150, y: 100, z: 30 });
    },
  );
});
