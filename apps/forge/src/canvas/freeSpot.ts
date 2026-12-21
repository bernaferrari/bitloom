import { partBounds } from "../model/geometry";
import type { Circuit, Note, Part, Project } from "../model/types";

/** A body on the grid: top-left corner and size, in grid units. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A body plus the caption row printed under it. */
const withCaption = (box: Box): Box => ({ ...box, h: box.h + 1 });

/**
 * The closest integer top-left where a body of `size` sits clear of every taken box (plus `gap` cells
 * all round). Exact, without scanning empty grid cells: a nearest free point either keeps the original
 * column or touches the vertical edge of a blocked range, and at each such column the merged blocked
 * rows give the closest free row directly.
 */
export function nearestFreeSpot(x: number, y: number, size: { w: number; h: number }, taken: readonly Box[], gap = 1) {
  // Each rectangle holds the integer top-left positions that would overlap that body + gap.
  const blocked = taken.map((b) => ({
    x0: Math.floor(b.x - size.w - gap) + 1,
    x1: Math.ceil(b.x + b.w + gap) - 1,
    y0: Math.floor(b.y - size.h - gap) + 1,
    y1: Math.ceil(b.y + b.h + gap) - 1,
  }));
  if (!blocked.some((box) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1)) return { x, y };
  const columns = [...new Set([x, ...blocked.flatMap((box) => [box.x0 - 1, box.x1 + 1])])].sort((a, b) => Math.abs(a - x) - Math.abs(b - x) || b - a);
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
    const row = band ? (y - (band.y0 - 1) < band.y1 + 1 - y ? band.y0 - 1 : band.y1 + 1) : y;
    const d2 = dx2 + (row - y) ** 2;
    if (d2 < distance) {
      best = { x: column, y: row };
      distance = d2;
    }
  }
  return best;
}

/** Two bodies share area (touching edges is fine: pins meet there). */
export const boxesOverlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Every part whose body overlaps another one, by a sweep along x so big boards stay cheap. */
export function overlappingParts(circuit: Circuit, project: Project): Set<string> {
  const items = circuit.parts.map((part) => ({ part, box: partBounds(part, project) })).sort((a, b) => a.box.x - b.box.x);
  const hits = new Set<string>();
  for (let i = 0; i < items.length; i++) {
    const a = items[i]!;
    for (let j = i + 1; j < items.length; j++) {
      const b = items[j]!;
      if (b.box.x >= a.box.x + a.box.w) break;
      // Puzzle fixtures sit where the level put them; only overlaps you can fix are shown.
      if (a.part.locked && b.part.locked) continue;
      if (boxesOverlap(a.box, b.box)) {
        hits.add(a.part.id);
        hits.add(b.part.id);
      }
    }
  }
  return hits;
}

/** The smallest box around a group of bodies. */
export function unionBox(boxes: readonly Box[]): Box | null {
  if (!boxes.length) return null;
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.w));
  const y1 = Math.max(...boxes.map((b) => b.y + b.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/**
 * How far a group of new bodies must shift to land clear of what is already on the board. The group
 * moves as one block, so a pasted circuit keeps its own layout. Zero when it already lands clear.
 */
export function clearOffset(fresh: readonly Box[], taken: readonly Box[], gap = 1) {
  const block = unionBox(fresh.map(withCaption));
  if (!block || !taken.some((b) => fresh.some((f) => boxesOverlap(f, b)))) return { dx: 0, dy: 0 };
  const x = Math.round(block.x);
  const y = Math.round(block.y);
  const spot = nearestFreeSpot(x, y, block, taken, gap);
  return { dx: spot.x - x, dy: spot.y - y };
}

const centreInside = (box: Box, other: Box) => {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  return cx > other.x && cx < other.x + other.w && cy > other.y && cy < other.y + other.h;
};

/**
 * After a drag: a part let go right on top of another (its centre inside that body) slides to the
 * nearest clear spot, carrying the rest of the dragged group. A drag that only grazes a neighbour is
 * left exactly where the hand put it. Returns the shift to apply to the moved parts, or null.
 */
export function settleDrop(before: Circuit, after: Circuit, project: Project): { ids: Set<string>; notes: Set<string>; dx: number; dy: number } | null {
  const previous = new Map(before.parts.map((part) => [part.id, part]));
  const moved = new Set<string>();
  for (const part of after.parts) {
    const old = previous.get(part.id);
    if (old && (old.x !== part.x || old.y !== part.y) && !part.locked) moved.add(part.id);
  }
  if (!moved.size) return null;
  const movedBoxes: Box[] = [];
  const others: Box[] = [];
  for (const part of after.parts) (moved.has(part.id) ? movedBoxes : others).push(partBounds(part, project));
  const room = others.map(withCaption);
  // Do not let a chip look wired by dropping its pin on another pin.
  const reuse = project.levelId === "and" && after.id === project.main;
  if (!reuse && !movedBoxes.some((box) => others.some((other) => centreInside(box, other)))) return null;
  const { dx, dy } = reuse ? clearOffset(movedBoxes, room.map(pinClearance)) : clearOffset(movedBoxes, room);
  if (!dx && !dy) return null;
  const oldNotes = new Map(before.notes.map((note: Note) => [note.id, note]));
  const notes = new Set(after.notes.filter((note) => { const old = oldNotes.get(note.id); return !!old && (old.x !== note.x || old.y !== note.y); }).map((note) => note.id));
  return { ids: moved, notes, dx, dy };
}

const pinClearance = (box: Box): Box => ({ ...box, x: box.x - 2, w: box.w + 4 });

/** The room parts already use on a circuit, with the caption row under each body ("both", "5 gates · 69 ps"). */
export function takenBoxes(parts: readonly Part[], project: Project, skip?: ReadonlySet<string>): Box[] {
  const taken = parts.filter((part) => !skip?.has(part.id)).map((part) => withCaption(partBounds(part, project)));
  return project.levelId === "and" && parts === project.circuits[project.main]?.parts ? taken.map(pinClearance) : taken;
}
