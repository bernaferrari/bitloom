/**
 * Wheel / trackpad gestures on the 2D canvas, Figma-style. Pure so it can be unit tested.
 *
 * - Trackpad two-finger scroll: pan in both axes.
 * - Mouse wheel: pan vertically; Shift + wheel pans horizontally.
 * - ⌘/Ctrl + wheel, and trackpad pinch (which browsers report as a ctrlKey wheel): zoom at the cursor.
 */
export interface WheelLike {
  deltaX: number;
  deltaY: number;
  /** 0 = pixels, 1 = lines, 2 = pages (WheelEvent.DOM_DELTA_*). */
  deltaMode: number;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}

export type WheelAction = { kind: "zoom"; factor: number } | { kind: "pan"; dx: number; dy: number };

const LINE_PX = 16;
const PAGE_PX = 800;
/** Zoom sensitivity per pixel of wheel delta; one mouse notch (~100px) is capped to ~±35%. */
const ZOOM_K = 0.0075;
const ZOOM_CLAMP = 40;

function toPx(d: number, mode: number) {
  return mode === 1 ? d * LINE_PX : mode === 2 ? d * PAGE_PX : d;
}

/** What a wheel event should do to the camera. Pan deltas are in screen pixels (divide by zoom for world). */
export function wheelAction(e: WheelLike): WheelAction {
  let dx = toPx(e.deltaX, e.deltaMode);
  let dy = toPx(e.deltaY, e.deltaMode);
  if (e.ctrlKey || e.metaKey) {
    // Pinch deltas are small and fractional; a ⌘+mouse notch is ~100px. Clamp so both feel the same.
    const d = Math.max(-ZOOM_CLAMP, Math.min(ZOOM_CLAMP, dy || dx));
    return { kind: "zoom", factor: Math.exp(-d * ZOOM_K) };
  }
  // Shift + wheel: horizontal. macOS already swaps the axes for Shift; Windows/Linux do not.
  if (e.shiftKey && dx === 0) {
    dx = dy;
    dy = 0;
  }
  return { kind: "pan", dx, dy };
}
