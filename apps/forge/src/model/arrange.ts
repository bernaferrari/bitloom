import type { Circuit, Project, Part } from "./types";
import { partBounds } from "./geometry";
import { nearestFreeSpot } from "../canvas/freeSpot";
import { LIBRARY } from "./library";

/** Rank forward paths between registers. Keep feedback and clock fanout
 * from forcing the entire design into a single circular dependency. */
export function arrangeCircuit(
  c: Circuit,
  project: Project,
  selected?: ReadonlySet<string>,
): Circuit {
  const moving = c.parts.filter((p) => !p.locked && (!selected || selected.has(p.id)));
  if (moving.length < 2) return c;
  const parts = new Map(moving.map((p) => [p.id, p]));
  const parents = new Map<string, string[]>(),
    children = new Map<string, string[]>();
  const rank = new Map<string, number>(),
    pending = new Map<string, number>();
  const isState = (p: Part) => ["reg", "dff", "ram", "counter"].includes(p.kind);
  for (const p of moving) {
    parents.set(p.id, []);
    children.set(p.id, []);
    rank.set(p.id, 0);
  }
  for (const { from, to } of c.wires) {
    const a = parts.get(from.part),
      b = parts.get(to.part);
    if (
      !a ||
      !b ||
      a === b ||
      isState(b) ||
      a.kind === "clock" ||
      /^(clk|clock|clr|reset|rst|en|enable)$/i.test(to.pin)
    )
      continue;
    parents.get(b.id)!.push(a.id);
    children.get(a.id)!.push(b.id);
  }
  const queue: string[] = [];
  for (const p of moving) {
    const n = parents.get(p.id)!.length;
    pending.set(p.id, n);
    if (!n) queue.push(p.id);
  }
  // Break remaining combinational cycles deterministically without recursion.
  let index = 0;
  const placed = new Set<string>();
  for (const p of moving) {
    if (!placed.has(p.id) && index === queue.length) queue.push(p.id);
    while (index < queue.length) {
      const id = queue[index++]!;
      if (placed.has(id)) continue;
      placed.add(id);
      for (const next of children.get(id)!) {
        if (placed.has(next)) continue;
        rank.set(next, Math.max(rank.get(next)!, rank.get(id)! + 1));
        pending.set(next, pending.get(next)! - 1);
        if (!pending.get(next)) queue.push(next);
      }
    }
  }
  const last = Math.max(1, ...rank.values());
  const columns: Part[][] = Array.from({ length: last + 1 }, () => []);
  const pos = new Map<string, number>();
  for (const p of moving) {
    const r = LIBRARY[p.kind]?.boundary === "output" ? last : rank.get(p.id)!;
    columns[r]!.push(p);
    pos.set(p.id, p.y);
  }
  for (const down of [true, false, true]) {
    for (const col of down ? columns : [...columns].reverse()) {
      const weight = new Map<string, number>();
      for (const p of col) {
        const adjacent = (down ? parents : children).get(p.id)!;
        const average = adjacent.length
          ? adjacent.reduce((sum, id) => sum + pos.get(id)!, 0) / adjacent.length
          : pos.get(p.id)!;
        weight.set(
          p.id,
          p.kind === "clock" || /^(reset|rst|clk|clock)$/i.test(p.label ?? "") ? Infinity : average,
        );
      }
      col.sort(
        (a, b) => weight.get(a.id)! - weight.get(b.id)! || a.y - b.y || a.id.localeCompare(b.id),
      );
      col.forEach((p, i) => pos.set(p.id, i));
    }
  }
  const bounds = new Map(moving.map((p) => [p.id, partBounds(p, project)]));
  const obstacles = c.parts.filter((p) => !parts.has(p.id)).map((p) => partBounds(p, project));
  const reserved = [
    ...obstacles,
    ...c.notes.map((n) => ({ x: n.x, y: n.y, w: Math.max(8, n.text.length * 0.7), h: 4 })),
  ];
  let x = Math.min(...moving.map((p) => p.x));
  const heights = columns.map((col) => col.reduce((h, p) => h + bounds.get(p.id)!.h + 6, 0));
  const top = Math.min(...moving.map((p) => p.y)),
    height = Math.max(...heights);
  const updated = new Map<string, Part>();
  columns.forEach((col, i) => {
    if (!col.length) return;
    let y = top + Math.floor((height - heights[i]!) / 2);
    let right = x;
    for (const p of col) {
      const size = bounds.get(p.id)!;
      const spot = reserved.length ? nearestFreeSpot(x, y, size, reserved) : { x, y };
      updated.set(p.id, { ...p, ...spot });
      right = Math.max(right, spot.x + size.w);
      y = spot.y + size.h + 6;
      if (reserved.length) reserved.push({ ...size, ...spot });
    }
    x = right + 12;
  });
  return {
    ...c,
    parts: c.parts.map((p) => updated.get(p.id) ?? p),
    wires: c.wires.map((w) =>
      w.via && (updated.has(w.from.part) || updated.has(w.to.part)) ? { ...w, via: undefined } : w,
    ),
  };
}
