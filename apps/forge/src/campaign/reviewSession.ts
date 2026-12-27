import { createStore } from "../state/store";
import type { CohortRow } from "./cohort";
import type { Assignment, Selection } from "./gradebook";
import type { Feedback, Stage } from "./path";

// Teach unmounts when a reviewer opens Help or a circuit copy. Keep the
// current selection and note in this tab's memory until explicit close.
// Never serialize staff files or comments into project or browser storage.
type Desk = {
  files: File[];
  rows?: CohortRow[];
  index: number | null;
  through: Assignment;
  hardwareThrough: Stage;
  filter: Selection;
  note?: Pick<Feedback, "target" | "comment">;
};
const blank: Desk = {
  files: [],
  rows: undefined,
  index: null,
  through: "computer",
  hardwareThrough: "computer",
  filter: "all",
  note: undefined,
};
export const desk = createStore(blank);

function guard(event: BeforeUnloadEvent) {
  event.preventDefault();
  event.returnValue = true;
}
export function setNote(note?: Desk["note"]) {
  if (note?.comment.trim()) window.addEventListener("beforeunload", guard);
  else window.removeEventListener("beforeunload", guard);
  desk.set({ note });
}
export function startReview(files: File[]) {
  setNote();
  desk.set({ ...blank, files, index: files.length === 1 ? 0 : null });
}
export function canDiscard(message: string) {
  return !desk.get().note?.comment.trim() || window.confirm(message);
}
