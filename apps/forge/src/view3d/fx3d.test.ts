// @vitest-environment jsdom
import * as THREE from "three";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { roundPolyline } from "../model/wireCrossings";
import { PREVIEW_CABLE_HEIGHT, BuildFx, previewCableTrack } from "./fx3d";
import { CONDUCTOR_THICKNESS } from "./conductor3d";
import { sampleTrack, type TrackPoint } from "./packets";
import { S } from "./three-util";

const route = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 3 }];
const effects: BuildFx[] = [];
const pointAt = (mesh: THREE.InstancedMesh, instance: number, localX = 0) => {
  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(instance, matrix);
  return new THREE.Vector3(localX, 0, 0).applyMatrix4(matrix);
};
const meshOf = (fx: BuildFx, name: string) => fx.group.getObjectByName(name) as THREE.InstancedMesh;
const setup = () => { const fx = new BuildFx(false); effects.push(fx); return fx; };
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    beginPath() {}, roundRect() {}, stroke() {}, fill() {}, fillRect() {},
    createRadialGradient() { return { addColorStop() {} }; },
  } as unknown as CanvasRenderingContext2D);
});
afterEach(() => { for (const fx of effects.splice(0)) fx.dispose(); vi.restoreAllMocks(); });

describe("rounded spatial wire previews", () => {
  it("uses the committed cable radius and keeps the exact source and destination", () => {
    const track = previewCableTrack(route);
    expect(track.pts.map(({ x, y }) => ({ x, y }))).toEqual(roundPolyline(route, .6));
    expect(track.pts[0]).toEqual({ ...route[0], h: PREVIEW_CABLE_HEIGHT / S });
    expect(track.pts.at(-1)).toEqual({ ...route.at(-1), h: PREVIEW_CABLE_HEIGHT / S });
    expect(track.pts.some((point) => point.x > 3.4 && point.x < 4 && point.y > 0 && point.y < .6)).toBe(true);
    expect(track.pts.some((point) => point.x === 4 && point.y === 0)).toBe(false);
  });

  it("draws real rounded shafts and joints at production height, with connected matrix endpoints", () => {
    const fx = setup(); fx.setBelt(route, "ready");
    const shafts = meshOf(fx, "wire-preview-conductor"), joints = meshOf(fx, "wire-preview-joints");
    expect(shafts.geometry).toBeInstanceOf(THREE.CylinderGeometry);
    expect(joints.geometry).toBeInstanceOf(THREE.SphereGeometry);
    expect(joints.count).toBe(shafts.count + 1);
    for (let i = 0; i < shafts.count; i++) {
      expect(pointAt(shafts, i, -.5).distanceTo(pointAt(joints, i))).toBeLessThan(1e-7);
      expect(pointAt(shafts, i, .5).distanceTo(pointAt(joints, i + 1))).toBeLessThan(1e-7);
      expect(pointAt(joints, i).y).toBeCloseTo(PREVIEW_CABLE_HEIGHT);
    }
    const first = pointAt(joints, 0), last = pointAt(joints, joints.count - 1);
    expect([first.x, first.z]).toEqual([0, 0]);
    expect(last.x).toBeCloseTo(.4); expect(last.z).toBeCloseTo(.3);
    const frame = new THREE.Matrix4(); joints.getMatrixAt(0, frame);
    const geometry = joints.geometry.clone().applyMatrix4(frame); geometry.computeBoundingBox();
    expect(geometry.boundingBox!.max.y - geometry.boundingBox!.min.y).toBeCloseTo(CONDUCTOR_THICKNESS);
    geometry.dispose();
  });

  it("moves aligned rounded parcels on that same curved track, including its final stretch", () => {
    const fx = setup(), track = previewCableTrack(route);
    fx.setBelt(route); fx.update(625, .016);
    const markers = meshOf(fx, "wire-preview-markers");
    expect(markers.geometry).toBeInstanceOf(THREE.SphereGeometry);
    const pitch = track.len / markers.count, offset = (625 / 1000 * 6) % pitch;
    for (let i = 0; i < markers.count; i++) {
      const sample = sampleTrack(track, offset + i * pitch), position = pointAt(markers, i);
      expect(position.x).toBeCloseTo(sample.x * S); expect(position.z).toBeCloseTo(sample.y * S);
      expect(position.y).toBeCloseTo(sample.h! * S + .007);
      const matrix = new THREE.Matrix4(); markers.getMatrixAt(i, matrix);
      const direction = new THREE.Vector3(1, 0, 0).transformDirection(matrix);
      expect(direction.x).toBeCloseTo(sample.dx); expect(direction.z).toBeCloseTo(sample.dy);
    }
    const short = [{ x: 0, y: 0 }, { x: .5, y: 0 }];
    fx.setBelt(short); fx.update(80, .016);
    expect(pointAt(markers, 0).x).toBeCloseTo(.048);
  });

  it("preserves real lift vertices and accepts already-rounded production paths without resmoothing", () => {
    const raised: TrackPoint[] = [{ x: 0, y: 0, h: .09 }, { x: 1, y: 0, h: .64 }, { x: 2, y: 0, h: .09 }];
    expect(previewCableTrack(raised).pts).toEqual(raised);
    const fx = setup(); fx.setBelt(raised, "replace", { rounded: true });
    const joints = meshOf(fx, "wire-preview-joints"), shafts = meshOf(fx, "wire-preview-conductor");
    expect(pointAt(joints, 1).y).toBeCloseTo(.064);
    expect(pointAt(shafts, 0, .5).y).toBeCloseTo(.064);
    const curved = previewCableTrack(route).pts;
    expect(previewCableTrack(curved, { rounded: true }).pts).toEqual(curved);
  });

  it("grows instance capacity for long paths and preserves all endpoints", () => {
    const fx = setup(), long: TrackPoint[] = Array.from({ length: 80 }, (_, i) => ({ x: i, y: i % 2 }));
    fx.setBelt(long);
    const expected = previewCableTrack(long), shafts = meshOf(fx, "wire-preview-conductor"), joints = meshOf(fx, "wire-preview-joints");
    expect(shafts.count).toBeGreaterThan(64);
    expect(shafts.count).toBe(expected.pts.length - 1);
    expect(joints.count).toBe(expected.pts.length);
    expect(pointAt(joints, joints.count - 1).x).toBeCloseTo(79 * S);
    fx.setBelt(route); expect(meshOf(fx, "wire-preview-conductor").count).toBe(previewCableTrack(route).pts.length - 1);
  });

  it("clears canceled and degenerate previews and removes motion for reduced-motion users", () => {
    const fx = setup();
    for (const points of [route, [route[0]!, route[0]!, ...route.slice(1)]]) {
      fx.setBelt(points); fx.update(100, .016);
      expect(meshOf(fx, "wire-preview-markers").count).toBeGreaterThan(0);
      fx.update(200, .016, true); expect(meshOf(fx, "wire-preview-markers").count).toBe(0);
    }
    for (const points of [null, [], [{ x: 0, y: 0 }, { x: 0, y: 0 }]]) {
      fx.setBelt(points); fx.update(100, .016);
      for (const name of ["wire-preview-conductor", "wire-preview-joints", "wire-preview-markers"]) expect(meshOf(fx, name).count).toBe(0);
    }
  });
});
