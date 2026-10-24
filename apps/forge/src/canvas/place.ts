import { G, type Part } from "../model/types";
import { LIBRARY, chipGeom, partName } from "../model/library";
import { partBounds } from "../model/geometry";
import { activeCircuit, addPart, addPartConnected, editor, toast, type QuickAdd } from "../state/editor";
import { sfx } from "../ui/sound";
import { resolveConnectionPort } from "../model/connection";
import { connectionMessage } from "../ui/connectionCopy";
import { quickConnectionWarning } from "../ui/quickConnectionCopy";
import { partLabel } from "../i18n";

export const viewport = { w: 800, h: 600 };

/** Open the same part picker from the canvas welcome and the construction toolbar. */
export function openPartPicker() {
  const cam = editor.get().camera;
  editor.set({ placing: null, quickAdd: {
    sx: viewport.w / 2 - 150, sy: viewport.h / 2 - 160,
    wx: (cam.x + viewport.w / 2 / cam.zoom) / G,
    wy: (cam.y + viewport.h / 2 / cam.zoom) / G,
  } });
}

function sizeOf(kind: string, chipId?: string) {
  if (kind === "chip") {
    const c = chipId ? editor.get().project.circuits[chipId] : undefined;
    return c ? chipGeom(c, editor.get().project) : { w: 6, h: 4, pins: [] };
  }
  const def = LIBRARY[kind]!;
  return def.geom(def.defaults);
}

/** Find the closest clear integer top-left, without scanning empty grid cells or changing the camera. */
function automaticPosition(x: number, y: number, size: { w: number; h: number }) {
  const state = editor.get();
  const gap = 1;
  // Each rectangle describes the integer top-left positions that would overlap an existing body + gap.
  const blocked = activeCircuit(state).parts.map((part) => {
    const bounds = partBounds(part, state.project);
    return {
      x0: Math.floor(bounds.x - size.w - gap) + 1,
      x1: Math.ceil(bounds.x + bounds.w + gap) - 1,
      y0: Math.floor(bounds.y - size.h - gap) + 1,
      y1: Math.ceil(bounds.y + bounds.h + gap) - 1,
    };
  });
  if (!blocked.some((box) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1)) return { x, y };

  // A nearest free point has the original x or touches a forbidden rectangle's vertical edge.
  // At each such x, merging blocked y intervals gives the closest free y directly.
  const columns = [...new Set([x, ...blocked.flatMap((box) => [box.x0 - 1, box.x1 + 1])])]
    .sort((a, b) => Math.abs(a - x) - Math.abs(b - x) || b - a);
  let best = { x, y };
  let distance = Infinity;
  for (const column of columns) {
    const dx2 = (column - x) ** 2;
    if (dx2 > distance) break;
    const intervals = blocked.filter((box) => column >= box.x0 && column <= box.x1).sort((a, b) => a.y0 - b.y0);
    const merged: { y0: number; y1: number }[] = [];
    for (const interval of intervals) {
      const last = merged.at(-1);
      if (last && interval.y0 <= last.y1 + 1) last.y1 = Math.max(last.y1, interval.y1);
      else merged.push({ y0: interval.y0, y1: interval.y1 });
    }
    const band = merged.find((interval) => y >= interval.y0 && y <= interval.y1);
    const row = band ? y - (band.y0 - 1) < band.y1 + 1 - y ? band.y0 - 1 : band.y1 + 1 : y;
    const d2 = dx2 + (row - y) ** 2;
    if (d2 < distance) {
      best = { x: column, y: row };
      distance = d2;
    }
  }
  return best;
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
  const before = editor.get();
  const source = q.from && resolveConnectionPort(before.project, activeCircuit(before), q.from);
  const want = (source?.pin.dir ?? q.from?.dir) === "out" ? "in" : "out";
  const opposite = q.from ? g.pins.filter((pin) => pin.dir === want) : [];
  const pin = opposite.find((pin) => pin.width === source?.pin.width) ?? opposite[0];
  if (q.from) {
    if (pin) {
      // Align the matching pin with the drop point.
      const px = pin.side === "l" ? 0 : pin.side === "r" ? g.w : pin.at;
      const py = pin.side === "t" ? 0 : pin.side === "b" ? g.h : pin.at;
      x = Math.round(q.wx - px);
      y = Math.round(q.wy - py);
    }
  } else {
    const position = automaticPosition(x, y, g);
    x = position.x;
    y = position.y;
  }
  const props: Part["props"] = kind === "chip" ? { circuit: chipId! } : {};
  if (q.from) {
    const { part, assessment } = addPartConnected(kind, x, y, props, { from: q.from, pin: pin?.id ?? "" });
    const s = editor.get();
    if (assessment.ok) {
      sfx("connect");
    } else {
      const name = kind === "chip" ? partName(part, s.project) : partLabel(s.locale, kind, partName(part, s.project));
      toast(quickConnectionWarning(s.locale, name, connectionMessage(s.locale, assessment)), "warn");
    }
  } else {
    addPart(kind, x, y, props);
    sfx("drop");
  }
  editor.set({ quickAdd: null });
}

/**
 * Bring a region (grid units) into the free board space, the way Figma scrolls to what you just made:
 * pan the least amount needed, and zoom out only when it cannot fit at the current zoom.
 */
export function revealRegion(r: { x0: number; y0: number; x1: number; y1: number }, clear = { top: 64, bottom: 150, side: 48 }) {
  const cam = editor.get().camera;
  const availW = Math.max(80, viewport.w - clear.side * 2);
  const availH = Math.max(80, viewport.h - clear.top - clear.bottom);
  const w = (r.x1 - r.x0) * G;
  const h = (r.y1 - r.y0) * G;
  const zoom = Math.max(0.2, Math.min(cam.zoom, availW / Math.max(1, w), availH / Math.max(1, h)));
  if (zoom < cam.zoom) {
    editor.set({ camera: { zoom, x: (r.x0 * G + w / 2) - (clear.side + availW / 2) / zoom, y: (r.y0 * G + h / 2) - (clear.top + availH / 2) / zoom } });
    return;
  }
  const left = cam.x + clear.side / zoom;
  const right = cam.x + (viewport.w - clear.side) / zoom;
  const top = cam.y + clear.top / zoom;
  const bottom = cam.y + (viewport.h - clear.bottom) / zoom;
  const dx = r.x0 * G < left ? r.x0 * G - left : r.x1 * G > right ? r.x1 * G - right : 0;
  const dy = r.y0 * G < top ? r.y0 * G - top : r.y1 * G > bottom ? r.y1 * G - bottom : 0;
  if (dx || dy) editor.set({ camera: { ...cam, x: cam.x + dx, y: cam.y + dy } });
}
