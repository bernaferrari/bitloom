import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { componentCameraPoints, frameCameraPose, scaledCameraPose, setCameraGestureEnabled } from "./cameraActions";
import type { LearningPose } from "./learningCamera";
import { EXAMPLES } from "../game/examples";
import { partBounds, placedPins } from "../model/geometry";

const corners = (x0: number, x1: number, z0: number, z1: number, top = .3) =>
  [x0, x1].flatMap((x) => [z0, z1].flatMap((z) => [0, top].map((y) => new THREE.Vector3(x, y, z))));
function project(pose: LearningPose, width: number, height: number, points: THREE.Vector3[]) {
  const camera = pose.fov ? new THREE.PerspectiveCamera(pose.fov, width / height, .001, 10000)
    : new THREE.OrthographicCamera(-pose.vh * width / height / 2, pose.vh * width / height / 2, pose.vh / 2, -pose.vh / 2, .001, 10000);
  const distance = pose.fov ? pose.vh / (2 * Math.tan(THREE.MathUtils.degToRad(pose.fov / 2))) : pose.vh * 4;
  camera.position.copy(pose.target).addScaledVector(pose.dir, distance);
  camera.lookAt(pose.target);
  camera.updateMatrixWorld();
  return points.map((point) => {
    const p = point.clone().project(camera);
    return { x: (p.x + 1) * width / 2, y: (1 - p.y) * height / 2, z: p.z };
  });
}

describe("explicit 3D camera recovery", () => {
  it.each([0, 38])("recovers from an arbitrary pan and scale while preserving the %s° projection and free orbit angle", (fov) => {
    const from = { target: new THREE.Vector3(90, -8, 20), dir: new THREE.Vector3(-.7, .8, 1.2).normalize(), vh: 100, fov };
    const points = corners(-3, 3, -1, 1);
    const region = { x: 60, y: 190, w: 680, h: 850 };
    const next = frameCameraPose(from, points, 800, 1180, region);
    expect(next.dir.equals(from.dir)).toBe(true);
    expect(next.fov).toBe(fov);
    expect(next.vh).toBeLessThan(20);
    expect(from.target.toArray()).toEqual([90, -8, 20]);
    for (const p of project(next, 800, 1180, points)) {
      expect(p.x).toBeGreaterThanOrEqual(region.x - 1);
      expect(p.x).toBeLessThanOrEqual(region.x + region.w + 1);
      expect(p.y).toBeGreaterThanOrEqual(region.y - 1);
      expect(p.y).toBeLessThanOrEqual(region.y + region.h + 1);
      expect(p.z).toBeLessThan(1);
    }
  });

  it("frames only the supplied selection including a selected wire's distant route, and leaves an empty selection alone", () => {
    const pose = { target: new THREE.Vector3(), dir: new THREE.Vector3(.3, 1.3, 1).normalize(), vh: 10, fov: 38 };
    const selected = corners(12, 13, 0, 1);
    const wire = [new THREE.Vector3(16, .04, 3)];
    const region = { x: 40, y: 40, w: 920, h: 600 };
    const partOnly = frameCameraPose(pose, selected, 1000, 720, region);
    const withWire = frameCameraPose(pose, [...selected, ...wire], 1000, 720, region);
    expect(withWire.vh).toBeGreaterThan(partOnly.vh);
    expect(partOnly.target.x).toBeGreaterThan(10);
    expect(frameCameraPose(pose, [], 1000, 720, region)).toBe(pose);
  });

  it.each([0, 1, 2, 3] as const)("contains the real four-bit GPU shader's sleeves and port words in a narrow canvas at rotation%s", (rot) => {
    const circuit = EXAMPLES.find((example) => example.id === "gpu")!.build();
    const shader = { ...Object.values(circuit.circuits).flatMap((definition) => definition.parts).find((part) => part.label === "shader")!, rot };
    const bounds = partBounds(shader, circuit);
    const body = { x0: bounds.x, y0: bounds.y, x1: bounds.x + bounds.w, y1: bounds.y + bounds.h, top: .11 };
    const points = componentCameraPoints(body, placedPins(shader, circuit));
    const region = { x: 40, y: 40, w: 660, h: 509 };
    for (const fov of [0, 38]) {
      const from = { target: new THREE.Vector3(), dir: new THREE.Vector3(-.45, 1.5, 1.2).normalize(), vh: 8, fov };
      const shellOnly = frameCameraPose(from, corners(body.x0 * .1, body.x1 * .1, body.y0 * .1, body.y1 * .1, body.top), 740, 627, region);
      const framed = frameCameraPose(from, points, 740, 627, region, { x: 112, y: 48 });
      expect(framed.dir.equals(from.dir)).toBe(true);
      expect(framed.fov).toBe(fov);
      expect(framed.vh).toBeGreaterThan(shellOnly.vh);
      for (const point of project(framed, 740, 627, points)) {
        // Up to100px of screen-space text must still fit beside every projected sleeve/value anchor.
        expect(point.x - 100).toBeGreaterThanOrEqual(region.x - 1);
        expect(point.x + 100).toBeLessThanOrEqual(region.x + region.w + 1);
        expect(point.y - 22).toBeGreaterThanOrEqual(region.y - 1);
        expect(point.y + 22).toBeLessThanOrEqual(region.y + region.h + 1);
      }
    }
  });

  it("zooms at the existing target and orientation, using the same hard limits for perspective and orthographic cameras", () => {
    const pose = { target: new THREE.Vector3(2, .1, 3), dir: new THREE.Vector3(.3, 1, 1).normalize(), vh: 4, fov: 38 };
    expect(scaledCameraPose(pose, .8, .2, 12).vh).toBe(3.2);
    expect(scaledCameraPose(pose, .001, .2, 12).vh).toBe(.2);
    const out = scaledCameraPose(pose, 100, .2, 12);
    expect(out.vh).toBe(12);
    expect(out.target.equals(pose.target)).toBe(true);
    expect(out.dir.equals(pose.dir)).toBe(true);
    expect(out.fov).toBe(pose.fov);
    expect(pose.vh).toBe(4);
  });

  it("lets OrbitControls register an editing touch without camera motion, then hands both touches back for pinch and rotation", () => {
    const controls = { enabled: true, enablePan: true, enableRotate: true, enableZoom: true };
    setCameraGestureEnabled(controls, true, true);
    expect(controls).toEqual({ enabled: true, enablePan: false, enableRotate: false, enableZoom: false });
    setCameraGestureEnabled(controls, false, true);
    expect(controls).toEqual({ enabled: true, enablePan: true, enableRotate: true, enableZoom: true });
    setCameraGestureEnabled(controls, true, false);
    expect(controls.enabled).toBe(false);
  });
});
