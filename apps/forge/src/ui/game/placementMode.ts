import { editor } from "../../state/editor";

/** Lessons and free design return to wiring after a drop; the factory keeps its stamp tool. */
export function finishPlacement(partId: string | null, keepStamping = false) {
  if (!partId) return;
  if (keepStamping || editor.get().placing?.repeat || editor.get().project.workshop) {
    editor.set({ selection: [] });
    return;
  }
  editor.set({ placing: null, selection: [partId] });
}
