import type { Vec } from "../model/types";
import type { PinInfo, Scene } from "./scene";

/**
 * A drop inside a part can mean "connect here" without aiming at a tiny pad.
 * Direct pin hits are handled first so replacing a driver and closing a feedback
 * loop remain deliberate gestures. Positions are in grid units, including after rotation.
 */
export function freePortOnBody(scene: Scene, fixed: PinInfo, point: Vec, halo = 0): PinInfo | null {
  if (fixed.spec.dir === "in" && scene.connectedIn.has(fixed.key)) return null;
  for (let i = scene.parts.length - 1; i >= 0; i--) {
    const body = scene.parts[i]!;
    if (point.x < body.x0 || point.x > body.x1 || point.y < body.y0 || point.y > body.y1) continue;
    if (body.part.id === fixed.part) return null;
    let nearest: PinInfo | null = null;
    let best = Infinity;
    for (const pin of body.pins) {
      if (pin.spec.dir === fixed.spec.dir || pin.spec.width !== fixed.spec.width) continue;
      if (pin.spec.dir === "in" && scene.connectedIn.has(pin.key)) continue;
      const distance = (pin.pos.x - point.x) ** 2 + (pin.pos.y - point.y) ** 2;
      if (distance < best) {
        nearest = pin;
        best = distance;
      }
    }
    return nearest;
  }
  // Outside a body, only infer a drop when a single pad is clearly closest.
  // Occupied and incompatible neighbours still count as competing targets.
  if (halo <= 0) return null;
  let best = Infinity,
    second = Infinity;
  let nearest: PinInfo | null = null;
  for (const pin of scene.pins) {
    const distance = (pin.pos.x - point.x) ** 2 + (pin.pos.y - point.y) ** 2;
    if (distance < best) {
      second = best;
      best = distance;
      nearest = pin;
    } else if (distance < second) second = distance;
  }
  if (
    !nearest ||
    best > halo * halo ||
    second < best * 1.21 ||
    nearest.part === fixed.part ||
    nearest.spec.dir === fixed.spec.dir ||
    nearest.spec.width !== fixed.spec.width ||
    (nearest.spec.dir === "in" && scene.connectedIn.has(nearest.key))
  )
    return null;
  return nearest;
}
