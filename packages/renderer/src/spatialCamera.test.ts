import { describe, expect, it } from "vitest";
import {
  createSpatialCamera,
  createSpatialProjector,
  fitSpatialCameraToBounds,
  orbitSpatialCamera,
  panSpatialCamera,
  spatialRayPlanePoint,
  spatialScreenRay,
  spatialBoundsCorners,
  zoomSpatialCamera,
} from "./spatialCamera";

const viewport = { width: 900, height: 600 };

describe("real spatial camera projection", () => {
  it("gives perspective depth a visible size difference while orthographic keeps its scale", () => {
    const camera = { ...createSpatialCamera("perspective"), yaw: 0, pitch: Math.PI / 2 };
    const perspective = createSpatialProjector(camera, viewport);
    const front = perspective({ x: 100, y: 0, z: 300 });
    const back = perspective({ x: 100, y: 0, z: 0 });
    expect(front.scale).toBeGreaterThan(back.scale);
    expect(front.x - viewport.width / 2).toBeGreaterThan(back.x - viewport.width / 2);
    const orthographic = createSpatialProjector(
      { ...camera, projection: "orthographic" },
      viewport,
    );
    expect(orthographic({ x: 100, y: 0, z: 300 }).x).toBeCloseTo(
      orthographic({ x: 100, y: 0, z: 0 }).x,
    );
  });

  it.each(["orthographic", "perspective"] as const)(
    "frames a deep multi-floor circuit without clipping (%s)",
    (projection) => {
      const bounds = { min: { x: -700, y: -400, z: -3 }, max: { x: 950, y: 800, z: 314 } };
      const camera = fitSpatialCameraToBounds(bounds, viewport, createSpatialCamera(projection));
      const project = createSpatialProjector(camera, viewport);
      for (const point of spatialBoundsCorners(bounds)) {
        const projected = project(point);
        expect(projected.visible).toBe(true);
        expect(projected.x).toBeGreaterThanOrEqual(55);
        expect(projected.x).toBeLessThanOrEqual(viewport.width - 55);
        expect(projected.y).toBeGreaterThanOrEqual(55);
        expect(projected.y).toBeLessThanOrEqual(viewport.height - 55);
      }
    },
  );

  it.each(["orthographic", "perspective"] as const)(
    "places points on the selected floor through the actual camera ray (%s)",
    (projection) => {
      const camera = {
        ...createSpatialCamera(projection),
        target: { x: 240, y: 160, z: 50 },
        yaw: -0.72,
        pitch: 0.63,
      };
      const project = createSpatialProjector(camera, viewport);
      for (const z of [0, 100, 250]) {
        const world = { x: 210, y: 175, z };
        const screen = project(world);
        const placed = spatialRayPlanePoint(spatialScreenRay(camera, viewport, screen), z)!;
        expect(placed.x).toBeCloseTo(world.x, 7);
        expect(placed.y).toBeCloseTo(world.y, 7);
        expect(placed.z).toBeCloseTo(z, 7);
      }
    },
  );

  it.each(["orthographic", "perspective"] as const)(
    "pans in screen pixels independent of angle and zoom (%s)",
    (projection) => {
      const camera = { ...createSpatialCamera(projection), zoom: 1.7 };
      const before = createSpatialProjector(camera, viewport)(camera.target);
      const after = createSpatialProjector(
        panSpatialCamera(camera, 64, -27, viewport),
        viewport,
      )(camera.target);
      expect(after.x - before.x).toBeCloseTo(64);
      expect(after.y - before.y).toBeCloseTo(-27);
    },
  );

  it("clamps orbit above the floor and refuses a plane behind or parallel to the camera", () => {
    const camera = createSpatialCamera();
    expect(orbitSpatialCamera(camera, 2000, -10000).pitch).toBeGreaterThan(0);
    expect(orbitSpatialCamera(camera, 0, 10000).pitch).toBeLessThan(Math.PI / 2);
    expect(zoomSpatialCamera(camera, 0)).toEqual(camera);
    expect(zoomSpatialCamera(camera, NaN)).toEqual(camera);
    expect(
      spatialRayPlanePoint({ origin: { x: 0, y: 0, z: 1 }, direction: { x: 1, y: 0, z: 0 } }, 0),
    ).toBeNull();
    expect(
      spatialRayPlanePoint({ origin: { x: 0, y: 0, z: 1 }, direction: { x: 0, y: 0, z: 1 } }, 0),
    ).toBeNull();
  });
});
