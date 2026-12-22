import { nearestFreeSpot } from "../canvas/freeSpot";
import { partBounds } from "../model/geometry";
import type { Circuit } from "../model/types";
import { commit, editor, requestFit } from "./editor";

// Resizing a shared definition affects every instance. Preserve their centres
// where possible and make room without moving unrelated components.
export function setChipFace(id: string, face: Circuit["face"]) {
  setPackage(id,face,undefined);
}
export function setPackage(id:string,face:Circuit["face"],design:Circuit["design"]){
  const project = editor.get().project;
  const chip = project.circuits[id];
  if (!chip || (chip.face === face && chip.design===design)) return;
  const resized = !!chip.face !== !!face || !!chip.design || !!design;
  commit((_c, prev) => {
    const next = { ...prev, circuits: { ...prev.circuits, [id]: { ...chip, face, design } } };
    if (!resized) return next;
    for (const circuit of Object.values(prev.circuits)) {
      const affected = circuit.parts.filter((p) => p.kind === "chip" && p.props.circuit === id);
      if (!affected.length) continue;
      const instances = new Set(affected);
      const taken = circuit.parts.filter((p) => !instances.has(p)).map((p) => partBounds(p, prev));
      const parts = circuit.parts.map((p) => {
        if (!instances.has(p)) return p;
        const before = partBounds(p, prev),
          after = partBounds(p, next);
        const spot = nearestFreeSpot(
          Math.round(p.x + (before.w - after.w) / 2),
          Math.round(p.y + (before.h - after.h) / 2),
          after,
          taken,
        );
        taken.push({ ...after, ...spot });
        return { ...p, ...spot };
      });
      next.circuits[circuit.id] = { ...circuit, parts };
    }
    return next;
  });
  if (resized) requestFit();
}
