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
 * fill at most this share of the free area on the limiting side. Small puzzles hit the zoom cap first
 * and sit centred in calm paper at working scale.
 */
export const STAGED_FILL = 0.55;
/** A phone has no width to spare: nearly the whole free width goes to the circuit. */
export const STAGED_FILL_PHONE = 0.94;
/**
 * Working scale (DESIGN-SYSTEM.md, Precision): parts are drawn at a working scale, never a showcase one.
 * A 4-cell switch is ~64 px at this zoom, an LED ~32 px, and every word on the board is at least 10 px.
 * Fit never frames a normal board closer than this; zooming in by hand still goes to MAX_ZOOM.
 */
export const WORKING_MAX_ZOOM = 1.6;
/** A very small board (the first puzzles: two switches and a light) may open this close: a switch is ~90 px. */
export const SMALL_BOARD_MAX_ZOOM = 2.4;
/** Kept for callers that want the plain cap. */
export const STAGED_MAX_ZOOM = WORKING_MAX_ZOOM;

/**
 * The Fit cap for a board of this size (world px, labels and solution room included): small boards get
 * up to 2.4× so precise parts are comfortably large, and the cap eases down to the 1.6× working scale
 * as the board grows. Part outlines stay thin at any zoom (their screen width is clamped in CSS).
 */
export function workingMaxZoom(bounds: Rect) {
  const span = Math.max(bounds.x1 - bounds.x0, (bounds.y1 - bounds.y0) * 1.4);
  const t = Math.min(1, Math.max(0, (span - 320) / 380));
  return SMALL_BOARD_MAX_ZOOM - (SMALL_BOARD_MAX_ZOOM - WORKING_MAX_ZOOM) * t;
}

export interface FitOptions {
  maxZoom?: number;
  /** Share (0–1] of the free area the bounds may fill; the rest stays as calm margin around them. */
  fill?: number;
}

export function fitViewport(bounds: Rect, width: number, height: number, insets: FitInsets, options: FitOptions = {}): Camera {
  const { maxZoom = workingMaxZoom(bounds), fill = 1 } = options;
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
