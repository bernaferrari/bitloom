import { buildScene, pickWire, type WireInfo, type Scene } from "./scene";
import { wireBranchAt, wireBranchVia } from "./wireBranch";
import { G, type Circuit, type Project, type Rot, type Part } from "../model/types";
import { LIBRARY, chipGeom, partName } from "../model/library";
import { partBounds, placedPins } from "../model/geometry";
import { activeCircuit, addPart, addPartConnected, editor, toast, type QuickAdd } from "../state/editor";
import { sfx } from "../ui/sound";
import { resolveConnectionPort } from "../model/connection";
import { connectionMessage } from "../ui/connectionCopy";
import { quickConnectionWarning } from "../ui/quickConnectionCopy";
import { partLabel } from "../i18n";
import { ghostRect, placeHeld } from "../ui/game/placing";
import { nearestFreeSpot, takenBoxes, unionBox } from "./freeSpot";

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

/** Find the closest clear integer top-left on the active circuit, without changing the camera. */
export function freeSpotFor(x: number, y: number, size: { w: number; h: number }) {
  const state = editor.get();
  // The new part's own caption row needs room too, so it never prints over the part under it.
  return nearestFreeSpot(x, y, { w: size.w, h: size.h + 1 }, takenBoxes(activeCircuit(state).parts, state.project));
}

export interface PlacementTarget { wire?: WireInfo | null; tolerance?: number }

let placementScene: { project: Project; circuit: Circuit; scene: Scene } | null = null;
function indicatorBranch(wx: number, wy: number, options?: PlacementTarget) {
  const state = editor.get(), circuit = activeCircuit(state), kind = state.placing?.kind;
  if (state.view === "pcb" || state.project.workshop || !kind || !["led", "probe", "hex"].includes(kind)) return null;
  if (placementScene?.project !== state.project || placementScene.circuit !== circuit)
    placementScene = { project: state.project, circuit, scene: buildScene(circuit, state.project) };
  const wire = options?.wire !== undefined ? options.wire : pickWire(placementScene.scene, { x: wx, y: wy }, options?.tolerance ?? 10 / (state.camera.zoom * G));
  if (!wire) return null;
  const width = placementScene.scene.pinByKey.get(`${wire.wire.from.part}:${wire.wire.from.pin}`)?.spec.width;
  if (!width || (kind === "led" && width !== 1) || (kind === "hex" && width !== 4)) return null;
  const branch = wireBranchAt(wire, { x: wx, y: wy });
  return branch ? { ...branch, from: wire.wire.from, width } : null;
}

/** Where the held part would really land for a pointer at a world point: the ghost, nudged clear of other parts. */
export function heldLanding(wx: number, wy: number, options?: PlacementTarget) {
  const p = editor.get().placing;
  if (!p) return null;
  const branch = indicatorBranch(wx, wy, options);
  const props: Part["props"] = branch && p.kind === "probe" ? { bits: branch.width } : {};
  const raw = ghostRect(p.kind, p.chip, p.rot, wx, wy);
  // Face the indicator terminal toward the tapped conductor. R rotates relative to this default.
  const rotation = branch ? (((branch.horizontal ? 3 : 0) + p.rot) % 4) as Rot : p.rot;
  const geom = branch ? LIBRARY[p.kind]!.geom({ ...LIBRARY[p.kind]!.defaults, ...props }) : null;
  const r = geom ? { ...raw, gw: geom.w, gh: geom.h, w: rotation % 2 ? geom.h : geom.w, h: rotation % 2 ? geom.w : geom.h } : raw;
  const pin = branch ? placedPins({ id: "preview", kind: p.kind, x: 0, y: 0, rot: rotation, props }, editor.get().project)[0]! : null;
  let x = branch && pin ? Math.round(branch.point.x - pin.dir.x * 2 - pin.pos.x) : r.x;
  let y = branch && pin ? Math.round(branch.point.y - pin.dir.y * 2 - pin.pos.y) : r.y;
  // Explicit rotations may need an elbow, but must not put the lens over the through-wire.
  if (branch && pin && branch.horizontal && pin.dir.y === 0) y = Math.round(branch.point.y - r.h - 2);
  if (branch && pin && !branch.horizontal && pin.dir.x === 0) x = Math.round(branch.point.x + 2);
  const spot = freeSpotFor(x, y, r);
  return { ...r, x: spot.x, y: spot.y, rotation, nudged: spot.x !== r.x || spot.y !== r.y, props, branch };
}

/** Click-to-place: stamp the held part at the nearest clear spot under the pointer. */
export function placeHeldFree(wx: number, wy: number, options?: PlacementTarget) {
  // The Workshop floor has its own tile rules.
  if (editor.get().project.workshop) return placeHeld(wx, wy);
  const landing = heldLanding(wx, wy, options);
  if (!landing) return null;
  if (landing.branch) {
    const kind = editor.get().placing!.kind;
    const pin = placedPins({ id: "preview", kind, x: landing.x, y: landing.y, rot: landing.rotation, props: landing.props }, editor.get().project)[0]!;
    const result = addPartConnected(kind, landing.x, landing.y, landing.props, { from: { ...landing.branch.from, dir: "out" }, pin: "i", rot: landing.rotation, via: wireBranchVia(landing.branch, pin) });
    sfx("connect");
    return result.part.id;
  }
  return placeHeld(landing.x + landing.w / 2, landing.y + landing.h / 2);
}

/** Place a part centred on a world point (grid units). */
export function placeAt(kind: string, wx: number, wy: number, chipId?: string) {
  const g = sizeOf(kind, chipId);
  // A drop over a part lands beside it instead of on top of it.
  const { x, y } = freeSpotFor(Math.round(wx - g.w / 2), Math.round(wy - g.h / 2), g);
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
    const position = freeSpotFor(x, y, g);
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

/** Bring the current selection into view after it landed somewhere new (a paste nudged clear, a duplicate). */
export function revealSelection() {
  const s = editor.get();
  const selected = new Set(s.selection);
  const box = unionBox(activeCircuit(s).parts.filter((part) => selected.has(part.id)).map((part) => partBounds(part, s.project)));
  if (box) revealRegion({ x0: box.x - 1, y0: box.y - 1, x1: box.x + box.w + 1, y1: box.y + box.h + 1 });
}
