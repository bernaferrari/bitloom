import * as THREE from "three";

export interface LearningPose {
  target: THREE.Vector3;
  dir: THREE.Vector3;
  vh: number;
  fov: number;
}
export interface CameraRegion {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Fit the actual projected bounds into the unobscured learning area, including perspective depth.
 * Only used when explicitly framing a guided lesson; ordinary orbit and pan remain user-owned.
 */
export function fitLearningPose(
  pose: LearningPose,
  points: readonly THREE.Vector3[],
  width: number,
  height: number,
  region: CameraRegion,
): LearningPose {
  if (!points.length || width < 1 || height < 1 || region.w < 80 || region.h < 80) return pose;
  const next = {
    ...pose,
    target: pose.target.clone(),
    dir: pose.dir.clone(),
    vh: Math.max(0.1, pose.vh),
  };
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), next.dir).normalize();
  const up = new THREE.Vector3().crossVectors(next.dir, right).normalize();
  const camera =
    pose.fov > 0
      ? new THREE.PerspectiveCamera(pose.fov, width / height, 0.001, 10000)
      : new THREE.OrthographicCamera();
  const projected = new THREE.Vector3();
  for (let pass = 0; pass < 12; pass++) {
    let distance = next.vh * 4;
    if (camera instanceof THREE.PerspectiveCamera)
      distance = next.vh / (2 * Math.tan(THREE.MathUtils.degToRad(next.fov / 2)));
    else {
      camera.left = (-next.vh * width) / height / 2;
      camera.right = -camera.left;
      camera.top = next.vh / 2;
      camera.bottom = -camera.top;
      camera.near = 0.001;
      camera.far = 10000;
    }
    camera.position.copy(next.target).addScaledVector(next.dir, distance);
    camera.lookAt(next.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const point of points) {
      projected.copy(point).project(camera);
      const x = ((projected.x + 1) * width) / 2;
      const y = ((1 - projected.y) * height) / 2;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    const scale = Math.max((x1 - x0) / region.w, (y1 - y0) / region.h);
    if (scale > 1) {
      next.vh *= scale * 1.015;
      continue;
    }
    const dx = (x0 + x1) / 2 - (region.x + region.w / 2);
    const dy = region.y + region.h / 2 - (y0 + y1) / 2;
    if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2) break;
    next.target
      .addScaledVector(right, (dx * next.vh) / height)
      .addScaledVector(up, (dy * next.vh) / height);
  }
  return next;
}
