import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { SelectionBoundsProjection3D } from "./selectionBounds3d";

describe("production3D selection projection", () => {
  it("follows free-camera orbit, geometry and resize while idle projections reuse the same union", () => {
    const projection = new SelectionBoundsProjection3D();
    const camera = new THREE.PerspectiveCamera(40, 2, .01, 100); camera.position.set(0, 2, 5); camera.lookAt(0, 0, 0);
    const points = [new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, .3, 1)];
    const first = { ...projection.project(points, camera, 800, 400)! };
    const cached = projection.project(points, camera, 800, 400);
    expect(projection.project(points, camera, 800, 400)).toBe(cached);
    camera.position.x = 3; camera.lookAt(0, 0, 0);
    expect(projection.project(points, camera, 800, 400)).not.toEqual(first);
    const orbit = { ...projection.project(points, camera, 800, 400)! };
    expect(projection.project(points, camera, 1600, 800)!.w).toBeCloseTo(orbit.w * 2);
    expect(projection.project([], camera, 800, 400)).toBeNull();
  });
  it("protects the viewport when a visible selection crosses the near plane", () => {
    const projection = new SelectionBoundsProjection3D(), camera = new THREE.PerspectiveCamera(40, 2, .1, 100);
    camera.position.set(0, 0, 0); camera.lookAt(0, 0, -1);
    const bounds = projection.project([new THREE.Vector3(0, 0, -.05), new THREE.Vector3(.01, .01, -.2)], camera, 800, 400)!;
    expect(bounds.x).toBeLessThanOrEqual(0); expect(bounds.x + bounds.w).toBeGreaterThanOrEqual(800);
    expect(bounds.y).toBeLessThanOrEqual(0); expect(bounds.y + bounds.h).toBeGreaterThanOrEqual(400);
    expect(projection.project([new THREE.Vector3(0, 0, 1)], camera, 800, 400)).toBeNull();
  });
});
