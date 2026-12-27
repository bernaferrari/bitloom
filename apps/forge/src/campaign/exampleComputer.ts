import { advance, makeExaminer, patchLead } from "./checks";
import { address, kits, newPath } from "./hardware";
import { stages } from "./path";

/** Instructor example assembled through the same pin edits and checks as the guided boards. */
export function completedPath() {
  const examine = makeExaminer();
  let p = newPath();
  Object.assign(p.computerPath, {
    prediction: "10",
    observed: true,
    identified: true,
    flag: "overflow",
    explanation: "Two positive operands produced a negative result.",
  });
  for (const id of stages) {
    for (const w of kits[id].leads) {
      p = patchLead(p, id, address(w.from), address(w.to)).project;
    }
    const advanced = advance(p, id, examine(p));
    if (advanced === p) throw Error("Cannot prepare " + id);
    p = advanced;
  }
  return p;
}
