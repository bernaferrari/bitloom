import {
  createSpatialProjector,
  spatialCameraBasis,
  spatialRayBoxDistance,
  spatialScreenRay,
} from "./spatialCamera";
import type { SpatialGeometry } from "./spatialGeometry";
import type { SpatialCamera, SpatialPick, SpatialViewport } from "./spatialTypes";

export function pickSpatialGeometry(
  geometry: SpatialGeometry,
  camera: SpatialCamera,
  viewport: SpatialViewport,
  screen: { x: number; y: number },
  radius = 12,
): SpatialPick | null {
  const project = createSpatialProjector(camera, viewport);
  const ray = spatialScreenRay(camera, viewport, screen);
  const eye = spatialCameraBasis(camera).eye;
  const axialScale = Math.max(
    1e-9,
    -(ray.direction.x * eye.x + ray.direction.y * eye.y + ray.direction.z * eye.z),
  );
  const hits = geometry.parts
    .map((part) => ({ part, distance: spatialRayBoxDistance(ray, part.bounds) }))
    .filter((hit): hit is typeof hit & { distance: number } => hit.distance !== null)
    .sort((a, b) => a.distance - b.distance);
  const front = hits[0];
  let pinHit: { componentId: string; pinId: string; distance: number; depth: number } | null = null;
  for (const part of geometry.parts)
    for (const pin of part.pins) {
      if (!pin.id) continue;
      const point = project(pin);
      const distance = Math.hypot(point.x - screen.x, point.y - screen.y);
      if (!point.visible || distance > radius) continue;
      if (front && front.part !== part && point.depth / axialScale > front.distance + 2) continue;
      if (
        !pinHit ||
        distance < pinHit.distance ||
        (distance === pinHit.distance && point.depth < pinHit.depth)
      )
        pinHit = { componentId: part.component.id, pinId: pin.id, distance, depth: point.depth };
    }
  if (pinHit) return { kind: "pin", componentId: pinHit.componentId, pinId: pinHit.pinId };

  let wireHit: { wireId: string; distance: number; depth: number } | null = null;
  for (const route of geometry.routes) {
    const projected = route.points.map(project);
    for (let i = 0; i + 1 < projected.length; i++) {
      const a = projected[i]!,
        b = projected[i + 1]!;
      if (!a.visible || !b.visible) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const length = dx * dx + dy * dy;
      const t = length
        ? Math.max(0, Math.min(1, ((screen.x - a.x) * dx + (screen.y - a.y) * dy) / length))
        : 0;
      const distance = Math.hypot(screen.x - a.x - dx * t, screen.y - a.y - dy * t);
      const depth =
        camera.projection === "perspective"
          ? 1 / ((1 - t) / a.depth + t / b.depth)
          : a.depth + (b.depth - a.depth) * t;
      if (distance > radius || (front && depth / axialScale > front.distance + 2)) continue;
      if (
        !wireHit ||
        distance < wireHit.distance ||
        (distance === wireHit.distance && depth < wireHit.depth)
      )
        wireHit = { wireId: route.wire.id, distance, depth };
    }
  }
  if (wireHit) return { kind: "wire", wireId: wireHit.wireId };
  return front ? { kind: "component", componentId: front.part.component.id } : null;
}
