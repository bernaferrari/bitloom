import type { EditorPoint } from "./geometry";
export type HitComponent = Readonly<{
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}>;
export type HitPin = Readonly<{
  id: string;
  x: number;
  y: number;
  dir: "in" | "out" | "inout";
  width?: number;
}>;
export type PinHitOwner = Readonly<{ id: string; pins: readonly HitPin[] }>;
export type HitJunction = Readonly<{ id: string; x: number; y: number }>;

export function screenPixelsToWorldDistance(screenPixels: number, zoom: number): number {
  return Math.max(0, screenPixels) / Math.max(0.05, zoom);
}

export function componentIdsAtPoint(
  point: EditorPoint,
  components: readonly HitComponent[],
  padding = 6,
): string[] {
  return [...components]
    .reverse()
    .filter(
      (component) =>
        point.x >= component.x - padding &&
        point.x <= component.x + component.width + padding &&
        point.y >= component.y - padding &&
        point.y <= component.y + component.height + padding,
    )
    .map((component) => component.id);
}

export function junctionIdAtPoint(
  point: EditorPoint,
  junctions: readonly HitJunction[],
  threshold = 8,
): string | null {
  let closest: string | null = null;
  let closestDistance = threshold;
  for (const junction of junctions) {
    const distance = Math.hypot(junction.x - point.x, junction.y - point.y);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = junction.id;
    }
  }
  return closest;
}

export function nearestPinAtPoint(
  point: EditorPoint,
  owners: readonly PinHitOwner[],
  maximumDistance: number,
  prefer?: "in" | "out",
): {
  compId: string;
  pinId: string;
  x: number;
  y: number;
  dir: "in" | "out" | "inout";
  width?: number;
} | null {
  const candidates: Array<{
    compId: string;
    pinId: string;
    x: number;
    y: number;
    dir: "in" | "out" | "inout";
    width?: number;
    distance: number;
    preferred: boolean;
  }> = [];
  for (const owner of owners) {
    for (const pin of owner.pins) {
      const distance = Math.hypot(pin.x - point.x, pin.y - point.y);
      if (distance > maximumDistance) continue;
      const preferred =
        prefer === "out"
          ? pin.dir === "out" || pin.dir === "inout"
          : prefer === "in"
            ? pin.dir === "in" || pin.dir === "inout"
            : false;
      candidates.push({
        compId: owner.id,
        pinId: pin.id,
        x: pin.x,
        y: pin.y,
        dir: pin.dir,
        ...(pin.width ? { width: pin.width } : {}),
        distance,
        preferred,
      });
    }
  }
  const pool =
    prefer && candidates.some((candidate) => candidate.preferred)
      ? candidates.filter((candidate) => candidate.preferred)
      : candidates;
  pool.sort((left, right) => left.distance - right.distance);
  const best = pool[0];
  return best
    ? {
        compId: best.compId,
        pinId: best.pinId,
        x: best.x,
        y: best.y,
        dir: best.dir,
        ...(best.width ? { width: best.width } : {}),
      }
    : null;
}
