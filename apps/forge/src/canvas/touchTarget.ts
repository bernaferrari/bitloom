import type { Vec } from "../model/types";

/** Apple's minimum touch target. A finger reaches a part within this box even when it is drawn smaller. */
export const TOUCH_TARGET_PX = 44;

/** A finger moves a few pixels during a tap; below this it is still a tap, not a drag. */
export const TOUCH_SLOP_PX = 10;

/** Press and hold this long (ms) to open a part's menu, like a right-click. Matches iOS. */
export const LONG_PRESS_MS = 500;

export interface TouchRect {
  part: { id: string };
  /** Bounds in grid units. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * The part a finger meant, when it landed just outside a part drawn smaller than a fingertip.
 * Each part's box grows to at least `min` screen pixels on both axes; the closest real body wins.
 * `point` is in grid units, `pxPerUnit` is screen pixels per grid unit (zoom × G).
 */
export function touchPartAt(parts: Iterable<TouchRect>, point: Vec, pxPerUnit: number, min = TOUCH_TARGET_PX): string | null {
  let best: string | null = null;
  let bestDistance = Infinity;
  const unit = Math.max(1e-6, pxPerUnit);
  for (const info of parts) {
    const w = info.x1 - info.x0, h = info.y1 - info.y0;
    const padX = Math.max(0, (min / unit - w) / 2);
    const padY = Math.max(0, (min / unit - h) / 2);
    if (point.x < info.x0 - padX || point.x > info.x1 + padX || point.y < info.y0 - padY || point.y > info.y1 + padY) continue;
    const dx = Math.max(info.x0 - point.x, 0, point.x - info.x1);
    const dy = Math.max(info.y0 - point.y, 0, point.y - info.y1);
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) { best = info.part.id; bestDistance = distance; }
  }
  return best;
}
