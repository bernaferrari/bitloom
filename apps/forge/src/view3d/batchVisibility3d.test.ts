import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { Batches } from "./three-util";

const make = () => ({ geo: new THREE.BoxGeometry(1, 1, 1), mat: new THREE.MeshBasicMaterial() });
function frustumAt(x: number, y = 0) {
  const camera = new THREE.OrthographicCamera(-2, 2, 2, -2, .01, 100);
  camera.position.set(x, y, 5); camera.lookAt(x, y, 0); camera.updateMatrixWorld();
  return new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
}

describe("live instance visibility bounds", () => {
  it("reveals a hidden state variant at its real location after close-up framing", () => {
    const batches = new Batches();
    const [batch, index] = batches.add("off-face", make, new THREE.Matrix4().makeTranslation(20, 0, 0), new THREE.Matrix4(), 0xffffff);
    batches.setShown(batch, index, false);
    batches.finalize(new THREE.Group());
    const frustum = frustumAt(20);
    expect(frustum.intersectsObject(batch.mesh!)).toBe(false);
    batches.setShown(batch, index, true);
    expect(frustum.intersectsObject(batch.mesh!)).toBe(true);
    expect(batch.mesh!.boundingSphere!.center.x).toBeCloseTo(20);
    const bounds = batch.mesh!.boundingSphere, version = batch.mesh!.instanceMatrix.version;
    batches.setShown(batch, index, true);
    expect(batch.mesh!.boundingSphere).toBe(bounds);
    expect(batch.mesh!.instanceMatrix.version).toBe(version);
    batches.dispose();
  });

  it("expands culling bounds after live movement and resizing, without dirtying unchanged transforms", () => {
    const batches = new Batches();
    const [batch, index] = batches.add("wire", make, new THREE.Matrix4(), new THREE.Matrix4(), 0xffffff);
    batches.finalize(new THREE.Group());
    expect(frustumAt(20).intersectsObject(batch.mesh!)).toBe(false);
    const moved = new THREE.Matrix4().makeTranslation(20, 0, 0);
    batches.setPost(batch, index, moved);
    expect(frustumAt(20).intersectsObject(batch.mesh!)).toBe(true);
    expect(frustumAt(40).intersectsObject(batch.mesh!)).toBe(false);
    batches.setPost(batch, index, moved.clone().multiply(new THREE.Matrix4().makeScale(44, 1, 1)));
    expect(frustumAt(40).intersectsObject(batch.mesh!)).toBe(true);
    const bounds = batch.mesh!.boundingSphere, version = batch.mesh!.instanceMatrix.version;
    batches.setPost(batch, index, batch.items[index]!.post.clone());
    expect(batch.mesh!.boundingSphere).toBe(bounds);
    expect(batch.mesh!.instanceMatrix.version).toBe(version);
    batches.dispose();
  });

  it("updates bounds for animated local movement and skips identical GPU-precision positions", () => {
    const batches = new Batches();
    const [batch] = batches.add("part", make, new THREE.Matrix4().makeTranslation(.1, 0, 0), new THREE.Matrix4(), 0xffffff, 0, 0, "gate");
    batches.finalize(new THREE.Group());
    const local = new THREE.Matrix4().makeTranslation(20, 0, 0);
    expect(frustumAt(20).intersectsObject(batch.mesh!)).toBe(false);
    batches.setPartLocal("gate", local);
    expect(frustumAt(20).intersectsObject(batch.mesh!)).toBe(true);
    const bounds = batch.mesh!.boundingSphere, version = batch.mesh!.instanceMatrix.version;
    batches.setPartLocal("gate", local.clone());
    expect(batch.mesh!.boundingSphere).toBe(bounds);
    expect(batch.mesh!.instanceMatrix.version).toBe(version);
    batches.setPartLocal("gate", null);
    expect(frustumAt(20).intersectsObject(batch.mesh!)).toBe(false);
    batches.dispose();
  });

  it("refreshes a rising instance after its initial collapsed frame was culled", () => {
    const batches = new Batches();
    const [batch] = batches.add("part", make, new THREE.Matrix4(), new THREE.Matrix4().makeTranslation(0, 20, 0), 0xffffff);
    batches.finalize(new THREE.Group());
    batches.rise(0, (time) => time);
    expect(frustumAt(0, 20).intersectsObject(batch.mesh!)).toBe(false);
    batches.rise(1000, (time) => time);
    expect(frustumAt(0, 20).intersectsObject(batch.mesh!)).toBe(true);
    const bounds = batch.mesh!.boundingSphere;
    batches.rise(2000, (time) => time);
    expect(batch.mesh!.boundingSphere).toBe(bounds);
    batches.dispose();
  });
});
