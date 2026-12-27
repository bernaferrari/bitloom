import { partGeom } from "../model/library";
import type { Part, Project } from "../model/types";
import type { Reference } from "./solutions";

const GAP_X = 5;
const MAX_GAP_X = 10;
const GAP_Y = 2;

export interface SketchLayout {
  at: Map<string, { x: number; y: number }>;
  w: number;
  h: number;
}

const partOf = (end: string) => (/^(IN|OUT|SCR):/.test(end) ? null : end.split(".")[0]!);

/**
 * Lays a sketch out left to right: each part one column after the parts that feed it (feedback wires
 * don't count), constants beside whatever they feed, rows ordered so that wires cross as little as possible.
 */
export function layoutSketch(ref: Reference, project: Project, inputs: readonly string[], outputs: readonly string[]): SketchLayout {
  const keys = ref.parts.map((p) => p.k);
  /** Where a pin sits, measured from the middle of its part. */
  const pinAt = new Map<string, number>();
  const size = new Map(ref.parts.map((p) => {
    const g = partGeom({ id: p.k, kind: p.kind, x: 0, y: 0, rot: 0, props: p.props ?? {} } as Part, project);
    for (const pin of g.pins) if (pin.side === "l" || pin.side === "r") pinAt.set(`${p.k}.${pin.id}`, pin.at - g.h / 2);
    return [p.k, { w: g.w, h: g.h }];
  }));
  const feeds = new Map(keys.map((k) => [k, new Set<string>()]));
  const fed = new Map(keys.map((k) => [k, new Set<string>()]));
  const fromPin = new Map(keys.map((k) => [k, [] as number[]]));
  const toPin = new Map(keys.map((k) => [k, [] as number[]]));
  const share = (list: readonly string[], end: string) => {
    const i = list.indexOf(end.slice(end.indexOf(":") + 1));
    return (i + 0.5) / Math.max(1, list.length);
  };
  for (const [a, b] of ref.wires) {
    const from = partOf(a);
    const to = partOf(b);
    if (from && to && from !== to) {
      feeds.get(from)!.add(to);
      fed.get(to)!.add(from);
    } else if (to && !from) fromPin.get(to)!.push(share(inputs, a));
    else if (from && !to) toPin.get(from)!.push(share(outputs, b));
  }

  // Columns: longest path, with feedback found by a depth-first walk in drawing order.
  const state = new Map<string, 1 | 2>();
  const loop = new Set<string>();
  const walk = (k: string) => {
    state.set(k, 1);
    for (const to of feeds.get(k)!) {
      if (state.get(to) === 1) loop.add(`${k}>${to}`);
      else if (!state.has(to)) walk(to);
    }
    state.set(k, 2);
  };
  for (const k of keys) if (!fed.get(k)!.size || fromPin.get(k)!.length) if (!state.has(k)) walk(k);
  for (const k of keys) if (!state.has(k)) walk(k);
  const col = new Map(keys.map((k) => [k, 0]));
  for (let pass = 0; pass < keys.length; pass++) {
    let moved = false;
    for (const k of keys) for (const to of feeds.get(k)!) {
      if (loop.has(`${k}>${to}`) || col.get(to)! > col.get(k)!) continue;
      col.set(to, col.get(k)! + 1);
      moved = true;
    }
    if (!moved) break;
  }
  // A constant (or a splitter on an input) belongs next to what it feeds, not far away at the left edge.
  for (const k of [...keys].reverse()) {
    const next = [...feeds.get(k)!].filter((to) => !loop.has(`${k}>${to}`)).map((to) => col.get(to)!);
    if (!fed.get(k)!.size && next.length) col.set(k, Math.max(col.get(k)!, Math.min(...next) - 1));
  }

  // A wire that skips columns reserves a lane in each one, so it passes between parts instead of behind them.
  const lanes: string[] = [];
  const lane = (id: string, c: number, before: string | null, pin: number | null) => {
    if (!size.has(id)) {
      size.set(id, { w: 0, h: 1 });
      feeds.set(id, new Set());
      fed.set(id, new Set());
      fromPin.set(id, []);
      toPin.set(id, []);
      col.set(id, c);
      lanes.push(id);
    }
    if (before) {
      feeds.get(before)!.add(id);
      fed.get(id)!.add(before);
    }
    if (pin !== null) fromPin.get(id)!.push(pin);
    return id;
  };
  /** Wires between neighbouring columns, with both pins' offsets: lining these up keeps wires straight. */
  const links: { from: string; to: string; bend: number }[] = [];
  const last = Math.max(0, ...col.values());
  for (const [a, b] of ref.wires) {
    const from = partOf(a);
    const to = partOf(b);
    if (from && to && (from === to || loop.has(`${from}>${to}`))) continue;
    const start = from ? col.get(from)! : -1;
    const end = to ? col.get(to)! : last + 1;
    let prev = from;
    let out = from ? (pinAt.get(a) ?? 0) : 0;
    for (let c = start + 1; c < end; c++) {
      const id = `~${a}@${c}`;
      if (prev && !size.has(id)) links.push({ from: prev, to: id, bend: out });
      prev = lane(id, c, prev, prev ? null : share(inputs, a));
      out = 0;
    }
    if (prev && to) links.push({ from: prev, to, bend: out - (pinAt.get(b) ?? 0) });
    if (prev && prev !== from) {
      if (to) {
        feeds.get(prev)!.add(to);
        fed.get(to)!.add(prev);
        if (from) {
          feeds.get(from)!.delete(to);
          fed.get(to)!.delete(from);
        }
      } else toPin.get(prev)!.push(share(outputs, b));
    }
  }
  const all = [...keys, ...lanes];
  const columns = Array.from({ length: last + 1 }, (_, c) => all.filter((k) => col.get(k) === c));
  const isLane = (k: string) => k.startsWith("~");
  const gap = (above: string, below: string | undefined) => (below === undefined ? 0 : isLane(above) && isLane(below) ? 0 : isLane(above) || isLane(below) ? 1 : GAP_Y);
  const height = (c: string[]) => c.reduce((sum, k, i) => sum + size.get(k)!.h + gap(k, c[i + 1]), 0);
  const h = Math.max(1, ...columns.map(height));
  const mid = new Map<string, number>();
  const place = (c: string[]) => {
    let y = (h - height(c)) / 2;
    c.forEach((k, i) => {
      mid.set(k, y + size.get(k)!.h / 2);
      y += size.get(k)!.h + gap(k, c[i + 1]);
    });
  };
  columns.forEach(place);
  const mean = (list: number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
  for (let sweep = 0; sweep < 8; sweep++) {
    const forward = sweep % 2 === 0;
    for (const c of forward ? columns : [...columns].reverse()) {
      const want = new Map(c.map((k) => {
        const parts = forward
          ? links.filter((l) => l.to === k).map((l) => mid.get(l.from)! + l.bend)
          : links.filter((l) => l.from === k).map((l) => mid.get(l.to)! - l.bend);
        const pins = (forward ? fromPin : toPin).get(k)!.map((s) => s * h);
        return [k, mean([...parts, ...pins]) ?? mid.get(k)!];
      }));
      c.sort((a, b) => want.get(a)! - want.get(b)!);
      place(c);
    }
  }
  // Let short columns slide towards the parts they talk to, keeping their order and spacing.
  for (const c of columns) {
    let floor = 0;
    c.forEach((k, i) => {
      const s = size.get(k)!;
      const near = mean(links.flatMap((l) => (l.to === k ? [mid.get(l.from)! + l.bend] : l.from === k ? [mid.get(l.to)! - l.bend] : []))) ?? mid.get(k)!;
      const room = h - height(c.slice(i));
      const y = Math.max(floor, Math.min(room, near - s.h / 2));
      mid.set(k, y + s.h / 2);
      floor = y + s.h + gap(k, c[i + 1]);
    });
  }

  // Each signal that turns between two columns needs its own track there.
  const tracks = (c: number) => new Set(columns[c]!.flatMap((k) => (feeds.get(k)!.size || toPin.get(k)!.length ? [isLane(k) ? k.slice(0, k.lastIndexOf("@")) : k] : []))).size;
  const at = new Map<string, { x: number; y: number }>();
  let x = 0;
  let w = 0;
  columns.forEach((c, i) => {
    const wide = Math.max(0, ...c.map((k) => size.get(k)!.w));
    for (const k of c) at.set(k, { x: x + Math.floor((wide - size.get(k)!.w) / 2), y: Math.round(mid.get(k)! - size.get(k)!.h / 2) });
    w = x + wide;
    x = w + Math.min(MAX_GAP_X, Math.max(GAP_X, 2 + tracks(i)));
  });
  // Rounding can close a gap by one cell; open it again.
  for (const c of columns) for (let i = 1; i < c.length; i++) {
    const above = at.get(c[i - 1]!)!;
    const here = at.get(c[i]!)!;
    here.y = Math.max(here.y, above.y + size.get(c[i - 1]!)!.h + Math.min(1, gap(c[i - 1]!, c[i]!)));
  }
  return { at, w, h };
}
