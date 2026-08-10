import type { EditorPoint } from "./geometry";
export type HitComponent = Readonly<{
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}>;
export type HitPin = Readonly<{ id: string; x: number; y: number; dir: string }>;
export type PinHitOwner = Readonly<{ id: string; pins: readonly HitPin[] }>;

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

export function nearestPinAtPoint(
  point: EditorPoint,
  owners: readonly PinHitOwner[],
  maximumDistance: number,
  prefer?: "in" | "out",
): { compId: string; pinId: string; x: number; y: number; dir: string } | null {
  let best: { compId: string; pinId: string; x: number; y: number; dir: string } | null = null;
  let bestScore = Infinity;
  for (const owner of owners) {
    for (const pin of owner.pins) {
      const distance = Math.hypot(pin.x - point.x, pin.y - point.y);
      if (distance > maximumDistance && !prefer) continue;
      const preferred =
        prefer === "out"
          ? pin.dir === "out" || pin.dir === "inout"
          : prefer === "in"
            ? pin.dir === "in" || pin.dir === "inout"
            : false;
      const score = distance - (preferred ? 8 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = { compId: owner.id, pinId: pin.id, x: pin.x, y: pin.y, dir: pin.dir };
      }
    }
  }
  return best;
}
