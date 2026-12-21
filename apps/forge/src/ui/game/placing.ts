import { LIBRARY, chipGeom } from "../../model/library";
import type { Rot } from "../../model/types";
import { addPart, editor, placementDefaults, setView } from "../../state/editor";
import { createStore } from "../../state/store";
import { sfx } from "../sound";
import type { Available } from "../PartPreview";

/* ---------- Placing a part from the hotbar (Shapez-style: pick, hover, click, click, click…) ---------- */

export function footprint(kind: string, chip?: string) {
  if (kind === "chip") {
    const c = chip ? editor.get().project.circuits[chip] : undefined;
    return c ? chipGeom(c, editor.get().project) : { w: 6, h: 4, pins: [] };
  }
  const def = LIBRARY[kind];
  return def ? def.geom({ ...def.defaults, ...placementDefaults(kind) }) : { w: 4, h: 2, pins: [] };
}

/** Grid rect (top-left + rotated size) a placement centred on a world point would occupy. */
export function ghostRect(kind: string, chip: string | undefined, rot: Rot, wx: number, wy: number) {
  const g = footprint(kind, chip);
  const w = rot % 2 ? g.h : g.w;
  const h = rot % 2 ? g.w : g.h;
  return { x: Math.round(wx - w / 2), y: Math.round(wy - h / 2), w, h, gw: g.w, gh: g.h };
}

export function startPlacing(a: Available) {
  const s = editor.get();
  const same = s.placing && s.placing.kind === a.kind && s.placing.chip === a.chip?.id;
  if (same) {
    cancelPlacing();
    return;
  }
  // the board (PCB) view is view-only; 2D, 2.5D and 3D can all place parts
  if (s.view === "pcb") setView("2d");
  editor.set({ placing: { kind: a.kind, chip: a.chip?.id, rot: s.placing?.rot ?? 0, repeat: s.placing?.repeat }, tool: "select", quickAdd: null });
  markSeen(a);
  sfx("pick");
}

export function cancelPlacing() {
  if (editor.get().placing) editor.set({ placing: null });
}

export function rotatePlacing(dir: 1 | -1 = 1) {
  const p = editor.get().placing;
  if (!p) return;
  editor.set({ placing: { ...p, rot: ((((p.rot + dir) % 4) + 4) % 4) as Rot } });
  sfx("click");
}

/** Drop the held part centred on a world point (grid units). Keeps holding it so you can stamp more. */
export function placeHeld(wx: number, wy: number) {
  const p = editor.get().placing;
  if (!p) return null;
  const r = ghostRect(p.kind, p.chip, p.rot, wx, wy);
  const id = addPart(p.kind, r.x, r.y, p.kind === "chip" ? { circuit: p.chip! } : {}, p.rot);
  // stay in "stamp" mode: no inspector pop-up after every placement
  editor.set({ selection: [] });
  sfx("drop");
  bumpStamp();
  return id;
}

/* ---------- Hotbar pages & keyboard ---------- */

export const hotbarStore = createStore({ page: 0, pages: 1, stamp: 0 });
const bumpStamp = () => hotbarStore.set((s) => ({ stamp: s.stamp + 1 }));

/** The slots of the visible page, registered by the hotbar so number keys can reach them. */
let visibleSlots: Available[] = [];
export const registerSlots = (slots: Available[]) => {
  visibleSlots = slots;
};

export function selectHotbarSlot(i: number) {
  const a = visibleSlots[i];
  if (a) startPlacing(a);
}

export function cycleHotbarPage(dir: 1 | -1 = 1) {
  hotbarStore.set((s) => ({ page: (((s.page + dir) % s.pages) + s.pages) % s.pages }));
}

/* ---------- "NEW" sparkles for freshly unlocked parts ---------- */

const SEEN_KEY = "forge:hotbar-seen";
export const seenStore = createStore<{ seen: Set<string> }>({ seen: readSeen() });

function readSeen(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

export const slotKey = (a: Available) => a.chip?.id ?? a.kind;

export function markSeen(a: Available) {
  const k = slotKey(a);
  const cur = seenStore.get().seen;
  if (cur.has(k)) return;
  const seen = new Set(cur).add(k);
  seenStore.set({ seen });
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
  } catch {
    /* ignore */
  }
}
