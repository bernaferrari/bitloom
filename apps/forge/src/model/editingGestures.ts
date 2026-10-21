import { moveSegment, routeVia, viaOf } from "./geometry";
import type { Circuit, Vec } from "./types";

export interface SelectionMove {
  origin: Map<string, Vec>;
  vias: Map<string, Vec[]>;
}

/** Capture once at pointer-down: repeated previews always use the original coordinates. */
export function captureSelectionMove(circuit: Circuit, selection: readonly string[]): SelectionMove {
  const selected = new Set(selection);
  const origin = new Map<string, Vec>();
  for (const part of circuit.parts)
    if (selected.has(part.id) && !part.locked) origin.set(part.id, { x: part.x, y: part.y });
  for (const note of circuit.notes)
    if (selected.has(note.id)) origin.set(note.id, { x: note.x, y: note.y });
  const vias = new Map<string, Vec[]>();
  for (const wire of circuit.wires)
    if (wire.via && origin.has(wire.from.part) && origin.has(wire.to.part)) vias.set(wire.id, wire.via);
  return { origin, vias };
}

/** Move a connected selection faithfully in either projection, keeping boundary routes anchored. */
export function applySelectionMove(circuit: Circuit, move: SelectionMove, dx: number, dy: number): Circuit {
  return {
    ...circuit,
    parts: circuit.parts.map((part) => {
      const at = move.origin.get(part.id);
      return at && (part.x !== at.x + dx || part.y !== at.y + dy) ? { ...part, x: at.x + dx, y: at.y + dy } : part;
    }),
    notes: circuit.notes.map((note) => {
      const at = move.origin.get(note.id);
      return at ? { ...note, x: at.x + dx, y: at.y + dy } : note;
    }),
    wires: move.vias.size ? circuit.wires.map((wire) => {
      const via = move.vias.get(wire.id);
      return via ? { ...wire, via: via.map((point) => ({ x: point.x + dx, y: point.y + dy })) } : wire;
    }) : circuit.wires,
  };
}

interface SegmentDrag {
  pts: Vec[];
  k: number;
  a: { pos: Vec; dir: Vec };
  b: { pos: Vec; dir: Vec };
  origVia: Vec[] | undefined;
}

/** Back off toward the starting segment instead of routing backwards into a component. */
export function draggedSegmentVia(drag: SegmentDrag, requestedDelta: number): { delta: number; via: Vec[] | undefined } {
  for (let delta = Math.round(requestedDelta); delta !== 0; delta -= Math.sign(delta)) {
    const via = viaOf(moveSegment(drag.pts, drag.k, delta, drag.a.dir, drag.b.dir));
    if (routeVia(drag.a.pos, drag.a.dir, drag.b.pos, drag.b.dir, via)) return { delta, via };
  }
  return { delta: 0, via: drag.origVia };
}
