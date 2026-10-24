import { LIBRARY } from "../model/library";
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

/** Where a part's name sits, as the board draws it: inputs on the left, outputs on the right, others above. */
export function labelSide(part: Pick<Part, "kind" | "rot">): "left" | "right" | "top" {
  const def = LIBRARY[part.kind];
  if (part.rot === 0 && (def?.boundary === "input" || part.kind === "clock" || part.kind === "const")) return "left";
  if (part.rot === 0 && def?.boundary === "output") return "right";
  return "top";
}

/** Inputs you operate by clicking (a double-click toggles twice); everything else renames on double-click. */
export function renamesOnDoubleClick(part: Pick<Part, "kind" | "locked">) {
  return !part.locked && part.kind !== "switch" && part.kind !== "button" && part.kind !== "number";
}
