import { editor } from "../../state/editor";

/** Lessons and free design return to wiring after a drop; the factory keeps its stamp tool. */
export function finishPlacement(partId: string | null, keepStamping = false) {
  if (!partId || keepStamping || editor.get().project.workshop) return;
  editor.set({ placing: null, selection: [partId] });
}
