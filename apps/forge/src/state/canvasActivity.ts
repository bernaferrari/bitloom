import { createStore } from "./store";

/** Presentation-only pointer activity; does not own gestures, simulation, or the document. */
export const canvasActivity = createStore({ active: false });
const pointers = new Set<number>();

function publish() {
  const active = pointers.size > 0;
  if (canvasActivity.get().active !== active) canvasActivity.set({ active });
}

export function beginCanvasPointer(pointerId: number) {
  pointers.add(pointerId);
  publish();
}

export function endCanvasPointer(pointerId: number) {
  pointers.delete(pointerId);
  publish();
}

export function resetCanvasActivity() {
  pointers.clear();
  publish();
}

/** A release outside the canvas still ends practice activity. Every listener is removable. */
export function listenCanvasActivity() {
  const release = (event: PointerEvent) => endCanvasPointer(event.pointerId);
  const visibility = () => {
    if (document.hidden) resetCanvasActivity();
  };
  window.addEventListener("pointerup", release, true);
  window.addEventListener("pointercancel", release, true);
  window.addEventListener("blur", resetCanvasActivity);
  document.addEventListener("visibilitychange", visibility);
  return () => {
    window.removeEventListener("pointerup", release, true);
    window.removeEventListener("pointercancel", release, true);
    window.removeEventListener("blur", resetCanvasActivity);
    document.removeEventListener("visibilitychange", visibility);
    resetCanvasActivity();
  };
}
