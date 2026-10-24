import type { Vec } from "../model/types";
import type { Scene } from "./scene";

/** A wire with one end moving and one end staying: dragging can line the two pins up so it runs straight. */
export interface StraightAnchor {
  /** Moving pin at the start of the drag (grid units). */
  from: Vec;
  /** The pin that stays put (grid units). */
  to: Vec;
}

export interface SmartGuide {
  x0: number;
  x1: number;
  y: number;
}

/** Side-facing wires between the moving set and the rest; few enough to check on every pointer move. */
export function straightAnchors(scene: Scene, moving: ReadonlySet<string>, limit = 24): StraightAnchor[] {
  const anchors: StraightAnchor[] = [];
  for (const info of scene.wires) {
    const { from, to } = info.wire;
    const a = moving.has(from.part), b = moving.has(to.part);
    if (a === b) continue;
    const mover = scene.pinByKey.get(a ? `${from.part}:${from.pin}` : `${to.part}:${to.pin}`);
    const fixed = scene.pinByKey.get(a ? `${to.part}:${to.pin}` : `${from.part}:${from.pin}`);
    if (!mover || !fixed || mover.dir.y !== 0 || fixed.dir.y !== 0) continue;
    anchors.push({ from: mover.pos, to: fixed.pos });
    if (anchors.length >= limit) break;
  }
  return anchors;
}

/**
 * Figma-style smart guide for wires: when a whole-cell move brings a pin within `reach` cells of its
 * partner's row, take that row, so the wire runs straight, and say where to draw the guide.
 */
export function snapStraight(anchors: readonly StraightAnchor[], dx: number, dy: number, reach = 1): { dy: number; guide: SmartGuide | null } {
  let best: StraightAnchor | null = null;
  let bestGap = Infinity;
  for (const anchor of anchors) {
    const need = anchor.to.y - anchor.from.y;
    const gap = Math.abs(need - dy);
    if (!Number.isInteger(need) || gap > reach || gap >= bestGap) continue;
    best = anchor;
    bestGap = gap;
  }
  if (!best) return { dy, guide: null };
  const snapped = best.to.y - best.from.y;
  const x = best.from.x + dx;
  return { dy: snapped, guide: { x0: Math.min(x, best.to.x), x1: Math.max(x, best.to.x), y: best.to.y } };
}
