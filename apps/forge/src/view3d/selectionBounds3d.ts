import * as THREE from "three";
import { SelectionBoundsAccumulator } from "../render/selectionBounds";

/** Camera-idle frames reuse the projected union; geometry is supplied only when it changes. */
export class SelectionBoundsProjection3D {
  private points: readonly THREE.Vector3[] | null = null;
  private width = 0;
  private height = 0;
  private matrix = new THREE.Matrix4();
  private next = new THREE.Matrix4();
  private point = new THREE.Vector4();
  private bounds = new SelectionBoundsAccumulator();

  project(points: readonly THREE.Vector3[], camera: THREE.Camera, width: number, height: number) {
    camera.updateMatrixWorld();
    this.next.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (points === this.points && width === this.width && height === this.height && this.matrix.equals(this.next)) return this.bounds.value;
    this.points = points; this.width = width; this.height = height; this.matrix.copy(this.next);
    this.bounds.reset();
    let crossesNear = false;
    for (const point of points) {
      this.point.set(point.x, point.y, point.z, 1).applyMatrix4(this.matrix);
      if (this.point.w <= 0 || this.point.z < -this.point.w) { crossesNear = true; continue; }
      if (this.point.z > this.point.w) continue;
      this.bounds.include((this.point.x / this.point.w + 1) * width / 2, (1 - this.point.y / this.point.w) * height / 2);
    }
    // A visible volume crossing the near plane can cover the whole viewport;
    // a clipped corner must not make an overlay assume that region is empty.
    if (crossesNear && this.bounds.value) this.bounds.include(0, 0, width, height);
    return this.bounds.value;
  }
}
