import type { Order } from "../game/hub";

/**
 * Pure layout for the workshop's hub buildings in 3D (grid units, y grows "down" like the 2D canvas).
 *
 * The hub terminals are ordinary parts with ids `hub_i{lane}_{label}` (supply), `hub_o{lane}_{label}`
 * (delivery) and `hub_clk`. Here we wrap them in buildings: a low loading dock under the terminals
 * and a tall hall behind it, plus a floor lane per hub lane between the two buildings.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TerminalBox extends Rect {
  id: string;
}

export interface Building {
  /** Low platform the terminals sit on. */
  dock: Rect;
  /** Tall block behind the dock (away from the factory floor). */
  hall: Rect;
  lanes: number[];
  terminals: string[];
}

export interface FloorLane {
  lane: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface HubLayout {
  supply: Building | null;
  delivery: Building | null;
  lanes: FloorLane[];
  /** Where the order beacon stands (on the delivery hall). */
  beacon: { x: number; y: number } | null;
  /** Union of everything above (for camera framing). */
  bounds: Rect | null;
}

export const HALL_DEPTH = 7;
const DOCK_PAD_BACK = 4.5;
const DOCK_PAD_FRONT = 0.5;
const DOCK_PAD_LABEL = 5.5;

export const isHubIn = (id: string) => id.startsWith("hub_i") || id === "hub_clk";
export const isHubOut = (id: string) => id.startsWith("hub_o");

/** Lane index of a hub terminal id, or null (clock / not a terminal). */
export function laneOf(id: string): number | null {
  const m = /^hub_[io](\d+)_/.exec(id);
  return m ? Number(m[1]) : null;
}

/** Terminal label from a hub id (hub_i0_Cin → "Cin"). */
export function labelOf(id: string): string | null {
  const m = /^hub_[io]\d+_(.+)$/.exec(id);
  return m ? m[1]! : null;
}

function extent(bs: Rect[]) {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const b of bs) {
    x0 = Math.min(x0, b.x);
    y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.w);
    y1 = Math.max(y1, b.y + b.h);
  }
  return { x0, y0, x1, y1 };
}

export function unionRect(rs: (Rect | null | undefined)[]): Rect | null {
  const list = rs.filter((r): r is Rect => !!r);
  if (!list.length) return null;
  const e = extent(list);
  return { x: e.x0, y: e.y0, w: e.x1 - e.x0, h: e.y1 - e.y0 };
}

function lanesIn(ts: TerminalBox[]) {
  return [...new Set(ts.map((t) => laneOf(t.id)).filter((l): l is number => l !== null))].sort((a, b) => a - b);
}

export function hubLayout(terms: TerminalBox[]): HubLayout {
  const ins = terms.filter((t) => isHubIn(t.id));
  const outs = terms.filter((t) => isHubOut(t.id));
  let supply: Building | null = null;
  let delivery: Building | null = null;
  if (ins.length) {
    const e = extent(ins);
    const dock = { x: e.x0 - DOCK_PAD_BACK, y: e.y0 - 2, w: e.x1 + DOCK_PAD_FRONT - (e.x0 - DOCK_PAD_BACK), h: e.y1 - e.y0 + 3 };
    supply = { dock, hall: { x: dock.x - HALL_DEPTH, y: dock.y, w: HALL_DEPTH, h: dock.h }, lanes: lanesIn(ins), terminals: ins.map((t) => t.id) };
  }
  if (outs.length) {
    const e = extent(outs);
    const dock = { x: e.x0 - DOCK_PAD_FRONT, y: e.y0 - 2, w: e.x1 + DOCK_PAD_LABEL - (e.x0 - DOCK_PAD_FRONT), h: e.y1 - e.y0 + 3 };
    delivery = { dock, hall: { x: dock.x + dock.w, y: dock.y, w: HALL_DEPTH, h: dock.h }, lanes: lanesIn(outs), terminals: outs.map((t) => t.id) };
  }

  // floor lanes between the two docks
  const lanes: FloorLane[] = [];
  const all = lanesIn(terms);
  const xa = supply ? supply.dock.x + supply.dock.w : delivery ? delivery.dock.x - 30 : 0;
  const xb = delivery ? delivery.dock.x : supply ? xa + 30 : 0;
  for (const l of all) {
    const e = extent(terms.filter((t) => laneOf(t.id) === l));
    lanes.push({ lane: l, x: xa, y: e.y0 - 1, w: Math.max(0, xb - xa), h: e.y1 - e.y0 + 2 });
  }
  // neighbouring lanes must not overlap: split the difference
  lanes.sort((a, b) => a.y - b.y);
  for (let i = 1; i < lanes.length; i++) {
    const a = lanes[i - 1]!;
    const b = lanes[i]!;
    if (a.y + a.h > b.y) {
      const mid = (a.y + a.h + b.y) / 2;
      a.h = mid - a.y;
      const bottom = b.y + b.h;
      b.y = mid;
      b.h = bottom - mid;
    }
  }

  const beacon = delivery ? { x: delivery.hall.x + delivery.hall.w / 2, y: delivery.hall.y + Math.min(delivery.hall.h / 2, 4) } : null;
  const bounds = unionRect([supply?.dock, supply?.hall, delivery?.dock, delivery?.hall]);
  return { supply, delivery, lanes, beacon, bounds };
}

/**
 * Which order the hub terminals are set up for. Several orders share the same terminal names
 * (A,B → Y), so a preferred guess (e.g. the UI's current order) wins when it matches.
 */
export function orderForTerminals(ids: string[], orders: Order[], completed: string[] = [], preferred?: Order | null): Order | null {
  const lane0 = ids.filter((id) => laneOf(id) === 0);
  const ins = lane0.filter((id) => id.startsWith("hub_i")).map((id) => labelOf(id)!).sort().join(",");
  const outs = lane0.filter((id) => id.startsWith("hub_o")).map((id) => labelOf(id)!).sort().join(",");
  if (!ins && !outs) return null;
  const fits = (o: Order) => o.inputs.map((x) => x.label).sort().join(",") === ins && o.outputs.map((x) => x.label).sort().join(",") === outs;
  if (preferred && fits(preferred)) return preferred;
  const done = new Set(completed);
  return orders.find((o) => fits(o) && !done.has(o.id)) ?? orders.find(fits) ?? null;
}
