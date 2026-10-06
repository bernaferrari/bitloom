import type {
  ProjectedSpatialPoint,
  SpatialBounds,
  SpatialCamera,
  SpatialPoint,
  SpatialProjection,
  SpatialViewport,
} from "./spatialTypes";

const FOV = Math.PI / 4;
const NEAR = 8;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const dot = (a: SpatialPoint, b: SpatialPoint) => a.x * b.x + a.y * b.y + a.z * b.z;
const add = (a: SpatialPoint, b: SpatialPoint, factor: number): SpatialPoint => ({
  x: a.x + b.x * factor,
  y: a.y + b.y * factor,
  z: a.z + b.z * factor,
});

export function createSpatialCamera(projection: SpatialProjection = "orthographic"): SpatialCamera {
  return {
    projection,
    target: { x: 0, y: 0, z: 0 },
    yaw: Math.PI / 4,
    pitch: Math.PI / 3,
    distance: 900,
    zoom: 1,
  };
}

export function spatialCameraBasis(camera: SpatialCamera) {
  const cy = Math.cos(camera.yaw),
    sy = Math.sin(camera.yaw);
  const cp = Math.cos(camera.pitch),
    sp = Math.sin(camera.pitch);
  return {
    right: { x: cy, y: sy, z: 0 },
    up: { x: -sy * sp, y: cy * sp, z: cp },
    eye: { x: sy * cp, y: -cy * cp, z: sp },
  };
}

/** Build once per frame: every point uses the same camera basis and focal length. */
export function createSpatialProjector(camera: SpatialCamera, viewport: SpatialViewport) {
  const basis = spatialCameraBasis(camera);
  const focal = Math.max(1, viewport.height) / (2 * Math.tan(FOV / 2));
  return (point: SpatialPoint): ProjectedSpatialPoint => {
    const relative = {
      x: point.x - camera.target.x,
      y: point.y - camera.target.y,
      z: point.z - camera.target.z,
    };
    const depth = camera.distance - dot(relative, basis.eye);
    const scale =
      camera.projection === "perspective"
        ? (focal * camera.zoom) / Math.max(NEAR, depth)
        : camera.zoom;
    return {
      x: viewport.width / 2 + dot(relative, basis.right) * scale,
      y: viewport.height / 2 - dot(relative, basis.up) * scale,
      depth,
      scale,
      visible: depth > NEAR && Number.isFinite(depth),
    };
  };
}

export function orbitSpatialCamera(camera: SpatialCamera, dx: number, dy: number): SpatialCamera {
  return {
    ...camera,
    yaw: (camera.yaw - dx * 0.006) % (Math.PI * 2),
    pitch: clamp(camera.pitch + dy * 0.006, 0.15, Math.PI / 2 - 0.05),
  };
}

export function zoomSpatialCamera(camera: SpatialCamera, factor: number): SpatialCamera {
  return Number.isFinite(factor) && factor > 0
    ? { ...camera, zoom: clamp(camera.zoom * factor, 0.06, 8) }
    : camera;
}

export function panSpatialCamera(
  camera: SpatialCamera,
  dx: number,
  dy: number,
  viewport: SpatialViewport = { width: 800, height: 600 },
): SpatialCamera {
  const basis = spatialCameraBasis(camera);
  const scale =
    camera.projection === "perspective"
      ? ((viewport.height / (2 * Math.tan(FOV / 2))) * camera.zoom) / camera.distance
      : camera.zoom;
  return {
    ...camera,
    target: add(add(camera.target, basis.right, -dx / scale), basis.up, dy / scale),
  };
}

export function spatialBoundsCorners(bounds: SpatialBounds): SpatialPoint[] {
  return [bounds.min.x, bounds.max.x].flatMap((x) =>
    [bounds.min.y, bounds.max.y].flatMap((y) =>
      [bounds.min.z, bounds.max.z].map((z) => ({ x, y, z })),
    ),
  );
}

export function fitSpatialCameraToBounds(
  bounds: SpatialBounds | null,
  viewport: SpatialViewport,
  camera: SpatialCamera = createSpatialCamera(),
  padding = 56,
): SpatialCamera {
  if (!bounds) return camera;
  const target = {
    x: (bounds.min.x + bounds.max.x) / 2,
    y: (bounds.min.y + bounds.max.y) / 2,
    z: (bounds.min.z + bounds.max.z) / 2,
  };
  const basis = spatialCameraBasis(camera);
  const halfWidth = Math.max(16, viewport.width / 2 - padding);
  const halfHeight = Math.max(16, viewport.height / 2 - padding);
  const focal = Math.max(1, viewport.height) / (2 * Math.tan(FOV / 2));
  let width = 1,
    height = 1,
    distance = 32;
  for (const point of spatialBoundsCorners(bounds)) {
    const relative = { x: point.x - target.x, y: point.y - target.y, z: point.z - target.z };
    const horizontal = Math.abs(dot(relative, basis.right));
    const vertical = Math.abs(dot(relative, basis.up));
    const towardsEye = dot(relative, basis.eye);
    width = Math.max(width, horizontal);
    height = Math.max(height, vertical);
    distance = Math.max(
      distance,
      towardsEye + NEAR + 16,
      towardsEye + (horizontal * focal * camera.zoom) / halfWidth,
      towardsEye + (vertical * focal * camera.zoom) / halfHeight,
    );
  }
  return {
    ...camera,
    target,
    distance: distance + 16,
    zoom:
      camera.projection === "orthographic"
        ? clamp(Math.min(halfWidth / width, halfHeight / height), 0.01, 4)
        : camera.zoom,
  };
}

export function spatialScreenRay(
  camera: SpatialCamera,
  viewport: SpatialViewport,
  screen: { x: number; y: number },
) {
  const basis = spatialCameraBasis(camera);
  const eye = add(camera.target, basis.eye, camera.distance);
  const focal = Math.max(1, viewport.height) / (2 * Math.tan(FOV / 2));
  const scale = camera.projection === "orthographic" ? camera.zoom : focal * camera.zoom;
  const right = (screen.x - viewport.width / 2) / scale;
  const up = -(screen.y - viewport.height / 2) / scale;
  if (camera.projection === "orthographic") {
    return {
      origin: add(add(eye, basis.right, right), basis.up, up),
      direction: { x: -basis.eye.x, y: -basis.eye.y, z: -basis.eye.z },
    };
  }
  const vector = add(
    add({ x: -basis.eye.x, y: -basis.eye.y, z: -basis.eye.z }, basis.right, right),
    basis.up,
    up,
  );
  const length = Math.hypot(vector.x, vector.y, vector.z);
  return {
    origin: eye,
    direction: { x: vector.x / length, y: vector.y / length, z: vector.z / length },
  };
}

export function spatialRayBoxDistance(
  ray: ReturnType<typeof spatialScreenRay>,
  bounds: SpatialBounds,
): number | null {
  let near = 0,
    far = Infinity;
  for (const axis of ["x", "y", "z"] as const) {
    const direction = ray.direction[axis];
    const origin = ray.origin[axis];
    if (Math.abs(direction) < 1e-9) {
      if (origin < bounds.min[axis] || origin > bounds.max[axis]) return null;
      continue;
    }
    const first = (bounds.min[axis] - origin) / direction;
    const second = (bounds.max[axis] - origin) / direction;
    near = Math.max(near, Math.min(first, second));
    far = Math.min(far, Math.max(first, second));
    if (far < near) return null;
  }
  return Number.isFinite(near) ? near : null;
}

export function spatialRayPlanePoint(
  ray: ReturnType<typeof spatialScreenRay>,
  z: number,
): SpatialPoint | null {
  if (Math.abs(ray.direction.z) < 1e-9) return null;
  const distance = (z - ray.origin.z) / ray.direction.z;
  return distance >= 0 && Number.isFinite(distance)
    ? add(ray.origin, ray.direction, distance)
    : null;
}
