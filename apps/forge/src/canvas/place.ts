import { G } from "../model/types";
import { LIBRARY, chipGeom, partGeom } from "../model/library";
import { activeCircuit, addPart, connect, editor, type QuickAdd } from "../state/editor";
import { sfx } from "../ui/sound";

export const viewport = { w: 800, h: 600 };

function sizeOf(kind: string, chipId?: string) {
  if (kind === "chip") {
    const c = chipId ? editor.get().project.circuits[chipId] : undefined;
    return c ? chipGeom(c) : { w: 6, h: 4, pins: [] };
  }
  const def = LIBRARY[kind]!;
  return def.geom(def.defaults);
}

/** Place a part centred on a world point (grid units). */
export function placeAt(kind: string, wx: number, wy: number, chipId?: string) {
  const g = sizeOf(kind, chipId);
  const x = Math.round(wx - g.w / 2);
  const y = Math.round(wy - g.h / 2);
  const id = addPart(kind, x, y, kind === "chip" ? { circuit: chipId! } : {});
  sfx("drop");
  return id;
}

export function placeAtCenter(kind: string, chipId?: string) {
  const cam = editor.get().camera;
  const wx = (cam.x + viewport.w / 2 / cam.zoom) / G;
  const wy = (cam.y + viewport.h / 2 / cam.zoom) / G;
  // fan new parts out in a loose grid so click-placed parts never pile up
  const n = activeCircuit().parts.length % 9;
  return placeAt(kind, wx + ((n % 3) - 1) * 10, wy + (Math.floor(n / 3) - 1) * 6, chipId);
}

/** Place from the quick-add menu; if it was opened by dragging a wire, connect it too. */
export function placeFromQuickAdd(q: QuickAdd, kind: string, chipId?: string) {
  const g = sizeOf(kind, chipId);
  let x = Math.round(q.wx - g.w / 2);
  let y = Math.round(q.wy - g.h / 2);
  if (q.from) {
    const want = q.from.dir === "out" ? "in" : "out";
    const pin = g.pins.find((p) => p.dir === want);
    if (pin) {
      // Align the matching pin with the drop point.
      const px = pin.side === "l" ? 0 : pin.side === "r" ? g.w : pin.at;
      const py = pin.side === "t" ? 0 : pin.side === "b" ? g.h : pin.at;
      x = Math.round(q.wx - px);
      y = Math.round(q.wy - py);
    }
  }
  const id = addPart(kind, x, y, kind === "chip" ? { circuit: chipId! } : {});
  if (q.from) {
    const s = editor.get();
    const part = activeCircuit(s).parts.find((p) => p.id === id)!;
    const want = q.from.dir === "out" ? "in" : "out";
    const pin = partGeom(part, s.project).pins.find((p) => p.dir === want);
    if (pin) {
      connect(q.from, { part: id, pin: pin.id, dir: pin.dir });
      editor.set({ selection: [id] });
    }
    sfx("connect");
  } else sfx("drop");
  editor.set({ quickAdd: null });
}
