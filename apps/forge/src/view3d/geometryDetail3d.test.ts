import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { Batches, gateShape, extrude } from "./three-util";
import { batchProjectedPixels, overviewExtrusion } from "./geometryDetail3d";
import { carveComponentEntrances, componentEntrances, componentInspectionInset } from "./componentEntrances3d";
import { partGeom } from "../model/library";
import type { Part, Project } from "../model/types";

const identity = () => new THREE.Matrix4();
function setup() {
  const detailed = new THREE.BoxGeometry(1, 1, 1, 8, 8, 8), overview = new THREE.BoxGeometry();
  const batches = new Batches(), material = new THREE.MeshBasicMaterial();
  const ref = batches.add("body", () => ({ geo: detailed, mat: material, overview: { geo: overview, worldSize: 1, minPixels: 36 } }), identity(), identity(), "#ff0000", "#004400", 0, "part");
  const scene = new THREE.Scene(); batches.finalize(scene);
  const camera = new THREE.OrthographicCamera(-20, 20, 20, -20, .1, 100);
  camera.position.z = 10; camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  return { batches, ref, detailed, overview, camera, scene };
}

describe("overview geometry", () => {
  it("reduces the detailed gate body while retaining its silhouette and material groups", () => {
    const part: Part = { id: "g", kind: "and", x: 0, y: 0, rot: 0, props: { bits: 8 } };
    const g = partGeom(part, { circuits: {} } as Project), w = g.w * .1, h = g.h * .1;
    const high = carveComponentEntrances(extrude(gateShape("and", w, h), .11, .009), componentEntrances(g.pins, w, h), { inspectionHeight: .119, inspectionInset: componentInspectionInset(w) });
    const low = overviewExtrusion(gateShape("and", w, h), .11);
    expect(low.attributes.position.count).toBeLessThan(high.attributes.position.count / 8);
    expect(new Set(low.groups.map(group => group.materialIndex))).toEqual(new Set([0, 1]));
    low.computeBoundingBox(); high.computeBoundingBox();
    expect(low.boundingBox!.max.x).toBeCloseTo(w, 3);
    expect(low.boundingBox!.max.z).toBeCloseTo(h, 3);
    expect(low.boundingBox!.max.y).toBeCloseTo(.11, 3);
    high.dispose(); low.dispose();
  });

  it("switches geometry with hysteresis, preserving the mesh, live transforms and shader buffers", () => {
    const { batches, ref: [batch, index], camera, detailed, overview } = setup();
    const mesh = batch.mesh!, matrices = mesh.instanceMatrix, colors = mesh.instanceColor;
    expect(batches.updateDetail(camera, 800)).toBe(true); // 20 pixel body
    expect(mesh.geometry).toBe(overview);
    expect(overview.getAttribute("aEmit")).toBe(detailed.getAttribute("aEmit"));
    expect(mesh.instanceMatrix).toBe(matrices); expect(mesh.instanceColor).toBe(colors);
    batches.setColor(batch, index, new THREE.Color("#00ff00"));
    batches.setEmit(batch, index, new THREE.Color("#220000"));
    batches.setPost(batch, index, new THREE.Matrix4().makeTranslation(2, 0, 0));
    const actual = new THREE.Matrix4(); mesh.getMatrixAt(0, actual); expect(actual.elements[12]).toBe(2);
    camera.zoom = 2; camera.updateProjectionMatrix();
    expect(batches.updateDetail(camera, 800)).toBe(false); // 40 px within hysteresis
    camera.zoom = 3; camera.updateProjectionMatrix();
    expect(batches.updateDetail(camera, 800)).toBe(true);
    expect(mesh.geometry).toBe(detailed);
    const color = new THREE.Color(); mesh.getColorAt(index, color); expect(color.getHex()).toBe(0x00ff00);
    expect(batch.emitAttr!.getX(index)).toBeGreaterThan(0);
    batches.dispose();
  });

  it("keeps overview geometry and live values when a growing batch reallocates its buffers", () => {
    const { batches, ref: [batch], camera, overview } = setup();
    batches.updateDetail(camera, 800);
    for (let i = 1; i < 24; i++) batches.add("body", () => { throw new Error("batch factory should be reused"); }, identity(), new THREE.Matrix4().makeTranslation(i, 0, 0), "#00ff00", "#0000ff", 0, `p${i}`);
    expect(batch.mesh!.geometry).toBe(overview);
    expect(batch.mesh!.count).toBe(24);
    expect(overview.getAttribute("aEmit")).toBe(batch.emitAttr);
    expect(batch.geo.getAttribute("aEmit")).toBe(batch.emitAttr);
    const matrix = new THREE.Matrix4(); batch.mesh!.getMatrixAt(23, matrix); expect(matrix.elements[12]).toBe(23);
    batches.dispose();
  });

  it("keeps detail for a nearby perspective instance and projects cable width independently of length", () => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 2);
    mesh.setMatrixAt(0, new THREE.Matrix4().makeTranslation(0, 0, -100));
    mesh.setMatrixAt(1, new THREE.Matrix4().makeTranslation(0, 0, -2));
    mesh.updateWorldMatrix(true, false);
    const camera = new THREE.PerspectiveCamera(45, 1, .1, 200); camera.updateMatrixWorld();
    expect(batchProjectedPixels(mesh, 1, camera, 800, () => true)).toBeGreaterThan(500);
    expect(batchProjectedPixels(mesh, 1, camera, 800, index => index === 0)).toBeLessThan(10);
    mesh.count = 1;
    mesh.setMatrixAt(0, new THREE.Matrix4().compose(new THREE.Vector3(0, 0, -100), new THREE.Quaternion(), new THREE.Vector3(100, .012, .03)));
    expect(batchProjectedPixels(mesh, 1, camera, 800, () => true, 2)).toBeLessThan(1);
    mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); mesh.dispose();
  });

  it("disposes both geometry levels exactly once and skips freed/hidden nearby items", () => {
    const { batches, ref: [batch, index], camera, detailed, overview } = setup();
    const highDispose = vi.spyOn(detailed, "dispose"), lowDispose = vi.spyOn(overview, "dispose");
    batches.setShown(batch, index, false);
    expect(batches.updateDetail(camera, 800)).toBe(true);
    batches.removePart("part");
    expect(batches.updateDetail(camera, 800)).toBe(false);
    batches.dispose();
    expect(highDispose).toHaveBeenCalledTimes(1); expect(lowDispose).toHaveBeenCalledTimes(1);
  });
});
