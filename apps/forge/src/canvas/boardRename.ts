import type { Part } from "../model/types";
import { createStore } from "../state/store";

/** The part whose name is being typed right on the board (double-click its name, or Enter / F2). */
export const boardRename = createStore<{ id: string | null }>({ id: null });

export function startBoardRename(id: string) {
  boardRename.set({ id });
}
export function stopBoardRename() {
  if (boardRename.get().id) boardRename.set({ id: null });
}

/** Inputs you operate by clicking (a double-click toggles twice); everything else renames on double-click. */
export function renamesOnDoubleClick(part: Pick<Part, "kind" | "locked">) {
  return !part.locked && part.kind !== "switch" && part.kind !== "button" && part.kind !== "number";
}
