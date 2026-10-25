import * as THREE from "three";

/** Same gate silhouette at overview scale; subpixel bores and bevels need no triangles. */
export function overviewExtrusion(shape: THREE.Shape, depth: number) {
  return new THREE.ExtrudeGeometry(shape, { depth, steps: 1, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2);
}

export interface OverviewGeometry {
  geo: THREE.BufferGeometry;
  /** Diameter in the batch geometry's local units, before instance and scene transforms. */
  worldSize: number;
  /** Restore detailed geometry above this projected diameter; default 36 CSS pixels. */
  minPixels?: number;
  /** For long shafts, project their width axis instead of their length. */
  scaleAxis?: 0 | 1 | 2;
}

const instance = new THREE.Matrix4(), world = new THREE.Matrix4(), view = new THREE.Matrix4();

/** Largest projected instance in a batch. Conservatively keep detail whenever one instance is near. */
export function batchProjectedPixels(mesh: THREE.InstancedMesh, size: number, camera: THREE.Camera, viewportHeight: number, visible: (index: number) => boolean, scaleAxis?: 0 | 1 | 2, stopAt = Infinity) {
  if (!(viewportHeight > 0) || !Number.isFinite(viewportHeight) || !(size > 0)) return Infinity;
  const scale = Math.abs(camera.projectionMatrix.elements[5]!) * viewportHeight / 2;
  const perspective = !!(camera as THREE.PerspectiveCamera).isPerspectiveCamera;
  let largest = 0;
  for (let i = 0; i < mesh.count; i++) {
    if (!visible(i)) continue;
    mesh.getMatrixAt(i, instance);
    world.multiplyMatrices(mesh.matrixWorld, instance);
    const offset = scaleAxis === undefined ? 0 : scaleAxis * 4;
    const instanceScale = scaleAxis === undefined ? world.getMaxScaleOnAxis() : Math.hypot(world.elements[offset]!, world.elements[offset + 1]!, world.elements[offset + 2]!);
    const diameter = size * instanceScale;
    if (!perspective) largest = Math.max(largest, diameter * scale);
    else {
      view.multiplyMatrices(camera.matrixWorldInverse, world);
      const distance = -view.elements[14]! - diameter / 2;
      // An instance touching the camera plane must retain detail, not divide by a tiny distance.
      if (distance <= 0) return Infinity;
      largest = Math.max(largest, diameter * scale / distance);
    }
    if (largest >= stopAt) return largest;
  }
  return largest;
}
