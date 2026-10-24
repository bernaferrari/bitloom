import type { Camera } from "../state/editor";
import type { Rect } from "./scene";
import type { ScreenBox } from "./signalLayout";

export interface FitInsets { left: number; right: number; top: number; bottom: number }

/** Lesson chrome occupies the top and bottom. Keep the circuit horizontally centred. */
export function lessonFitInsets(width: number, height: number, card?: ScreenBox, hotbar?: ScreenBox): FitInsets {
  // Phones keep only a thin margin, so switches and pins stay big enough for a child's finger.
  const side = width < 600 ? 12 : Math.min(80, width * 0.1);
  const bottomInset = hotbar ? Math.max(80, height - hotbar.y + 20) : 128;
  // A goal card docked at the left of a wide screen owns that whole column: Hint, Why and Learn grow it
  // downwards after the Fit, so the circuit is framed to its right rather than below it.
  if (card && width >= 900 && card.x < width * 0.2 && card.x + card.w < width * 0.4) {
    const left = card.x + card.w + 32;
    return { left, right: Math.max(side, 32), top: 72, bottom: Math.min(bottomInset, height - 200) };
  }
  const top = card ? Math.max(80, card.y + card.h + 20) : 104;
  const bottom = bottomInset;
  const vertical = top + bottom;
  // Very short views still retain a usable region; normal desktop/portrait views use the measured chrome.
  const scale = vertical > height - 120 ? Math.max(0, (height - 120) / vertical) : 1;
  return { left: side, right: side, top: top * scale, bottom: bottom * scale };
}

/**
 * A staged board (a puzzle beside its goal card): the starting parts plus the room the solution needs
 * fill about this share of the free area on the limiting side (labels included, so the parts themselves
 * take about 55–60%): a switch reads as a real toggle and the board feels composed, not lost in paper.
 */
export const STAGED_FILL = 0.72;
/** A phone has no width to spare: nearly the whole free width goes to the circuit. */
export const STAGED_FILL_PHONE = 0.94;
/** Never so close that one switch turns into a cartoon (a 4-cell switch is ~170 px here). */
export const STAGED_MAX_ZOOM = 4.2;

export interface FitOptions {
  maxZoom?: number;
  /** Share (0–1] of the free area the bounds may fill; the rest stays as calm margin around them. */
  fill?: number;
}

export function fitViewport(bounds: Rect, width: number, height: number, insets: FitInsets, options: FitOptions = {}): Camera {
  const { maxZoom = 2.6, fill = 1 } = options;
  const availableWidth = Math.max(1, width - insets.left - insets.right);
  const availableHeight = Math.max(1, height - insets.top - insets.bottom);
  const zoom = Math.min(maxZoom, Math.max(0.04, fill * Math.min(availableWidth / Math.max(1, bounds.x1 - bounds.x0), availableHeight / Math.max(1, bounds.y1 - bounds.y0))));
  const centreX = insets.left + availableWidth / 2;
  const centreY = insets.top + availableHeight / 2;
  return { zoom, x: (bounds.x0 + bounds.x1) / 2 - centreX / zoom, y: (bounds.y0 + bounds.y1) / 2 - centreY / zoom };
}

/** A remount or a document edit is not a Fit command. Preserve the camera through view transitions. */
export function createFitRequestTracker(initialRequest = 0) {
  let applied = initialRequest;
  return (request: number) => {
    if (request === applied) return false;
    applied = request;
    return true;
  };
}

/**
 * The board size each circuit was last framed for. A camera kept from another window size (the
 * Workshop opened on a phone, then on a laptop) would leave the board tiny or cut off, so the first
 * open after the layout changed frames it again. Small jitters (a scrollbar, a resized panel) don't count.
 */
export function createLayoutMemory(tolerance = 48) {
  const sizes = new Map<string, { w: number; h: number }>();
  return {
    remember(key: string, w: number, h: number) {
      sizes.set(key, { w, h });
    },
    changed(key: string, w: number, h: number) {
      const last = sizes.get(key);
      return !!last && (Math.abs(last.w - w) > tolerance || Math.abs(last.h - h) > tolerance);
    },
  };
}
