import { useRef, type PointerEvent } from "react";
import { placeHeldFree } from "../../canvas/place";
import { screenToWorld } from "../../canvas/Canvas2D";
import { G } from "../../model/types";
import { editor } from "../../state/editor";
import type { Available } from "../PartPreview";
import { cancelPlacing, startPlacing } from "./placing";

// HTML drag-and-drop on a phone usually needs a long press. Keep taps
// and horizontal scrolling native, and handle an upward swipe ourselves.
export function useTileDrag() {
  const touch = useRef<{ id: number; startY: number; dragging: boolean } | null>(null);
  const consumed = useRef(false);
  function finish(e: PointerEvent<HTMLButtonElement>, drop: boolean) {
    const state = touch.current;
    if (!state || state.id !== e.pointerId) return;
    touch.current = null;
    delete e.currentTarget.dataset.touchCarrying;
    if (!state.dragging) return;
    consumed.current = true;
    if (drop) {
      const canvas = document.elementFromPoint(e.clientX, e.clientY)?.closest("svg.canvas");
      if (canvas && editor.get().view === "2d") {
        const rect = canvas.getBoundingClientRect();
        const w = screenToWorld(editor.get().camera, e.clientX - rect.left, e.clientY - rect.top);
        placeHeldFree(w.x / G, w.y / G);
      }
    }
    cancelPlacing();
  }
  return (a: Available) => ({
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (!e.isPrimary) return;
      consumed.current = false;
      if (e.pointerType !== "touch" || editor.get().view !== "2d") return;
      touch.current = { id: e.pointerId, startY: e.clientY, dragging: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: PointerEvent<HTMLButtonElement>) {
      const state = touch.current;
      if (!state || state.id !== e.pointerId || state.dragging || state.startY - e.clientY < 9)
        return;
      state.dragging = true;
      e.currentTarget.dataset.touchCarrying = "";
      const held = editor.get().placing;
      if (!held || held.kind !== a.kind || held.chip !== a.chip?.id) startPlacing(a);
    },
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => finish(e, true),
    onPointerCancel: (e: PointerEvent<HTMLButtonElement>) => finish(e, false),
    onLostPointerCapture: (e: PointerEvent<HTMLButtonElement>) => finish(e, false),
    onClick(e: { detail: number }) {
      if (!consumed.current || e.detail === 0) startPlacing(a);
      consumed.current = false;
    },
  });
}
