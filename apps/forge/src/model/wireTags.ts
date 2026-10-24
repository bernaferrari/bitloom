import type { Circuit, Vec, Wire } from "./types";

/*
 * Wire tags: a colour sleeve and a name marker, the way real looms are labelled. They organise a
 * design and never change what it computes. A tag colour is never a signal colour (green 1, grey 0,
 * blue bus, amber unknown, red error): it sits on a sleeve around the wire, so the live value inside
 * stays readable. See DESIGN-SYSTEM.md, "Wire tags".
 */

/** The six tag colours, in swatch order. Stored by name, drawn from the `--tag-*` tokens. */
export const WIRE_TAGS = ["violet", "pink", "teal", "brown", "black", "olive"] as const;
export type WireTag = (typeof WIRE_TAGS)[number];

/** The same values as theme.css `--tag-*`, for 3D and for canvases that cannot read CSS. */
export const WIRE_TAG_HEX: Record<WireTag, string> = {
  violet: "#8b4fcf",
  pink: "#c9407f",
  teal: "#12858c",
  brown: "#8a5a33",
  black: "#343a46",
  olive: "#7a7a1c",
};

export const MAX_WIRE_LABEL = 40;

export const isWireTag = (v: unknown): v is WireTag => typeof v === "string" && (WIRE_TAGS as readonly string[]).includes(v);

/** One line, trimmed, at most 40 characters. Empty means "no name". */
export function normalizeWireLabel(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_WIRE_LABEL);
}

/** The next colour for the C shortcut: none → violet → … → olive → none. */
export function nextWireTag(tag: WireTag | undefined, dir: 1 | -1 = 1): WireTag | undefined {
  const order: (WireTag | undefined)[] = [undefined, ...WIRE_TAGS];
  const i = order.indexOf(tag);
  return order[(i + dir + order.length) % order.length];
}

/** Every wire that carries the same signal as `wireId`: the wires leaving the same output pin. */
export function signalWires(circuit: Circuit, wireId: string): Wire[] {
  const wire = circuit.wires.find((w) => w.id === wireId);
  if (!wire) return [];
  return circuit.wires.filter((w) => w.from.part === wire.from.part && w.from.pin === wire.from.pin);
}

/** Set (or clear, with `null`) the tag and/or name of some wires. Returns the same circuit when nothing changes. */
export function withWireTags(circuit: Circuit, ids: ReadonlySet<string>, patch: { tag?: WireTag | null; label?: string | null }): Circuit {
  let changed = false;
  const wires = circuit.wires.map((w) => {
    if (!ids.has(w.id)) return w;
    const next: Wire = { ...w };
    if (patch.tag !== undefined) {
      if (patch.tag) next.tag = patch.tag;
      else delete next.tag;
    }
    if (patch.label !== undefined) {
      const label = patch.label ? normalizeWireLabel(patch.label) : "";
      if (label) next.label = label;
      else delete next.label;
    }
    if (next.tag === w.tag && next.label === w.label) return w;
    changed = true;
    return next;
  });
  return changed ? { ...circuit, wires } : circuit;
}

/* ---------- Where markers go along a wire (2D and 3D share this) ---------- */

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface MarkerSpot {
  x: number;
  y: number;
  /** Distance along the wire. */
  s: number;
}

const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/** A long wire repeats its marker this often (world px), like markers on a cable every metre. */
export const MARKER_SPACING = 320;
/** Keep markers off the sleeves at each end. */
const END_CLEAR = 22;

/**
 * Centres for a wire's name markers: on straight runs (never over a bend), clear of the end sleeves,
 * of every box in `avoid` (parts and their names) and of markers already placed (`placed`, updated).
 * One marker on a short wire, one about every MARKER_SPACING px on a long one.
 */
export function markerSpots(px: readonly Vec[], cum: readonly number[], size: { w: number; h: number }, avoid: readonly Box[], placed: Box[] = [], spacing = MARKER_SPACING): MarkerSpot[] {
  const len = cum[cum.length - 1] ?? 0;
  if (px.length < 2 || len < END_CLEAR * 2 + Math.min(size.w, size.h)) return [];
  // Straight stretches where a marker fits whole, clipped to the part of the wire between the sleeves.
  const runs: { a: number; b: number; i: number }[] = [];
  for (let i = 1; i < px.length; i++) {
    const p = px[i - 1]!;
    const q = px[i]!;
    const horizontal = Math.abs(q.y - p.y) < 1e-6;
    const half = (horizontal ? size.w : size.h) / 2 + 2;
    const a = Math.max(cum[i - 1]! + half, END_CLEAR + half);
    const b = Math.min(cum[i]! - half, len - END_CLEAR - half);
    if (b >= a) runs.push({ a, b, i });
  }
  if (!runs.length) return [];
  const at = (s: number, i: number): Vec => {
    const p = px[i - 1]!;
    const q = px[i]!;
    const l = cum[i]! - cum[i - 1]! || 1;
    const k = (s - cum[i - 1]!) / l;
    return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
  };
  const boxAt = (c: Vec): Box => ({ x0: c.x - size.w / 2 - 3, y0: c.y - size.h / 2 - 2, x1: c.x + size.w / 2 + 3, y1: c.y + size.h / 2 + 2 });
  const count = Math.max(1, Math.floor(len / spacing));
  const out: MarkerSpot[] = [];
  for (let k = 0; k < count; k++) {
    const target = (len * (k + 0.5)) / count;
    let best: { s: number; c: Vec; box: Box; d: number } | null = null;
    for (const run of runs) {
      // Try the closest point of this run, then walk away from it in small steps.
      const from = Math.min(run.b, Math.max(run.a, target));
      for (let step = 0; step <= 40; step++) {
        const offset = Math.ceil(step / 2) * 8 * (step % 2 ? 1 : -1);
        const s = from + offset;
        if (s < run.a || s > run.b) continue;
        const d = Math.abs(s - target);
        if (best && d >= best.d) continue;
        const c = at(s, run.i);
        const box = boxAt(c);
        if (avoid.some((b) => overlaps(b, box)) || placed.some((b) => overlaps(b, box))) continue;
        if (out.some((m) => Math.abs(m.s - s) < spacing * 0.45)) continue;
        best = { s, c, box, d };
        break;
      }
    }
    // A marker that would stray far from its stretch of wire would label the wrong place.
    if (!best || best.d > spacing * 0.6) continue;
    out.push({ x: best.c.x, y: best.c.y, s: best.s });
    placed.push(best.box);
  }
  return out;
}

/** The points of a polyline between distances s0 and s1 (for drawing a sleeve on part of a wire). */
export function subPolyline(px: readonly Vec[], cum: readonly number[], s0: number, s1: number): Vec[] {
  const out: Vec[] = [];
  const point = (s: number) => {
    let i = 1;
    while (i < cum.length - 1 && cum[i]! < s) i++;
    const p = px[i - 1]!;
    const q = px[i]!;
    const l = cum[i]! - cum[i - 1]! || 1;
    const k = Math.min(1, Math.max(0, (s - cum[i - 1]!) / l));
    return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
  };
  if (px.length < 2 || s1 <= s0) return out;
  out.push(point(s0));
  for (let i = 1; i < px.length - 1; i++) if (cum[i]! > s0 && cum[i]! < s1) out.push(px[i]!);
  out.push(point(s1));
  return out;
}

/** A bus starts with its width slash: its sleeves sit just past it. */
export const BUS_SLEEVE_INSET = 18;

/** Mid-run sleeves along a long unnamed tagged wire (none on wires shorter than two marker spacings). */
export function midSleeves(len: number): number[] {
  if (len < MARKER_SPACING * 1.6) return [];
  const n = Math.max(1, Math.floor(len / MARKER_SPACING));
  return Array.from({ length: n }, (_, k) => (len * (k + 0.5)) / n);
}

/** Where a tagged wire wears its colour sleeves: one near each end, plus one per marker spot on long unnamed wires. */
export const SLEEVE = { inset: 5, length: 10, mid: 12 } as const;
export function sleeveRanges(len: number, mids: readonly number[] = [], inset: number = SLEEVE.inset): [number, number][] {
  if (len < inset * 2 + SLEEVE.length * 2 + 4) {
    // A very short wire wears one sleeve in the middle.
    const m = len / 2;
    return len > SLEEVE.length ? [[m - SLEEVE.length / 2, m + SLEEVE.length / 2]] : [];
  }
  const ranges: [number, number][] = [
    [inset, inset + SLEEVE.length],
    [len - inset - SLEEVE.length, len - inset],
  ];
  for (const s of mids) ranges.push([s - SLEEVE.mid / 2, s + SLEEVE.mid / 2]);
  return ranges;
}

/** A Verilog-friendly base name for a labelled net: "addr[3:0]" → "addr", "carry out" → "carry_out". */
export function verilogBaseName(label: string): string {
  return label.replace(/\s*\[[^\]]*\]\s*$/, "").trim().replace(/\s+/g, "_");
}
