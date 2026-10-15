import type { Camera } from "../state/editor";
import type { Rect } from "./scene";
import type { ScreenBox } from "./signalLayout";

export interface FitInsets { left: number; right: number; top: number; bottom: number }

/** Lesson chrome occupies the top and bottom. Keep the circuit horizontally centred. */
export function lessonFitInsets(width: number, height: number, card?: ScreenBox, hotbar?: ScreenBox): FitInsets {
  const side = Math.min(80, width * 0.1);
  const top = card ? Math.max(80, card.y + card.h + 20) : 104;
  const bottom = hotbar ? Math.max(80, height - hotbar.y + 20) : 128;
  const vertical = top + bottom;
  // Very short views still retain a usable region; normal desktop/portrait views use the measured chrome.
  const scale = vertical > height - 120 ? Math.max(0, (height - 120) / vertical) : 1;
  return { left: side, right: side, top: top * scale, bottom: bottom * scale };
}

export function fitViewport(bounds: Rect, width: number, height: number, insets: FitInsets): Camera {
  const availableWidth = Math.max(1, width - insets.left - insets.right);
  const availableHeight = Math.max(1, height - insets.top - insets.bottom);
  const zoom = Math.min(2.6, Math.max(0.2, Math.min(availableWidth / Math.max(1, bounds.x1 - bounds.x0), availableHeight / Math.max(1, bounds.y1 - bounds.y0))));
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
