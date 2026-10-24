import type { Vec } from "../model/types";

/** An axis-aligned box on the board, in 2D px. */
export interface CaptionRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Where a gate's plain word goes. The 2D caption sits under the part; in 3D a cable can run
 * through that strip, so the word moves to the clear side. When both sides are crossed the word
 * stays on the least crossed side and gets a paper backing that the cable visibly passes under.
 */
export interface CaptionSlot {
  side: "below" | "above";
  backed: boolean;
}

/** Cells of the segment index, in 2D px (a gate is about 40 px wide). */
const CELL = 32;

/** Does segment a→b touch the box? (Liang–Barsky clip.) */
export function segmentHitsRect(a: Vec, b: Vec, r: CaptionRect): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let t0 = 0;
  let t1 = 1;
  const edges: [number, number][] = [
    [-dx, a.x - r.x0],
    [dx, r.x1 - a.x],
    [-dy, a.y - r.y0],
    [dy, r.y1 - a.y],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
  }
  return true;
}

/**
 * Wire segments bucketed on a coarse grid, built once per wire layout so each caption only
 * tests the few segments near it (no per-frame work, no gates × segments scan).
 */
export class SegmentIndex {
  private cells = new Map<string, [Vec, Vec][]>();

  constructor(polylines: Iterable<readonly Vec[]>) {
    for (const pts of polylines) {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]!;
        const b = pts[i]!;
        const cx0 = Math.floor(Math.min(a.x, b.x) / CELL);
        const cx1 = Math.floor(Math.max(a.x, b.x) / CELL);
        const cy0 = Math.floor(Math.min(a.y, b.y) / CELL);
        const cy1 = Math.floor(Math.max(a.y, b.y) / CELL);
        for (let cx = cx0; cx <= cx1; cx++)
          for (let cy = cy0; cy <= cy1; cy++) {
            const key = `${cx},${cy}`;
            const list = this.cells.get(key);
            if (list) list.push([a, b]);
            else this.cells.set(key, [[a, b]]);
          }
      }
    }
  }

  /** How many distinct segments pass through the box. */
  crossings(r: CaptionRect): number {
    const seen = new Set<[Vec, Vec]>();
    for (let cx = Math.floor(r.x0 / CELL); cx <= Math.floor(r.x1 / CELL); cx++)
      for (let cy = Math.floor(r.y0 / CELL); cy <= Math.floor(r.y1 / CELL); cy++)
        for (const seg of this.cells.get(`${cx},${cy}`) ?? [])
          if (!seen.has(seg) && segmentHitsRect(seg[0], seg[1], r)) seen.add(seg);
    return seen.size;
  }
}

const overlaps = (a: CaptionRect, b: CaptionRect) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Part footprints bucketed like the wires, so "is another part here?" stays local. */
export class RectIndex {
  private cells = new Map<string, (CaptionRect & { id: string })[]>();

  constructor(rects: Iterable<CaptionRect & { id: string }>) {
    for (const r of rects)
      for (let cx = Math.floor(r.x0 / CELL); cx <= Math.floor(r.x1 / CELL); cx++)
        for (let cy = Math.floor(r.y0 / CELL); cy <= Math.floor(r.y1 / CELL); cy++) {
          const key = `${cx},${cy}`;
          const list = this.cells.get(key);
          if (list) list.push(r);
          else this.cells.set(key, [r]);
        }
  }

  /** Does any part other than `except` cover part of the box? */
  hits(r: CaptionRect, except?: string): boolean {
    for (let cx = Math.floor(r.x0 / CELL); cx <= Math.floor(r.x1 / CELL); cx++)
      for (let cy = Math.floor(r.y0 / CELL); cy <= Math.floor(r.y1 / CELL); cy++)
        for (const p of this.cells.get(`${cx},${cy}`) ?? []) if (p.id !== except && overlaps(p, r)) return true;
    return false;
  }
}

/**
 * Pick the caption's side: under the part like 2D when that strip is clear, else above when that
 * one is clear, else the least crossed side on a paper backing. Another part covering a strip
 * counts as blocked too.
 */
export function chooseCaptionSlot(
  below: CaptionRect,
  above: CaptionRect,
  wires: SegmentIndex,
  parts?: RectIndex,
  self?: string,
): CaptionSlot {
  const cost = (r: CaptionRect) => wires.crossings(r) + (parts?.hits(r, self) ? 100 : 0);
  const b = cost(below);
  if (b === 0) return { side: "below", backed: false };
  const a = cost(above);
  if (a === 0) return { side: "above", backed: false };
  return { side: a < b ? "above" : "below", backed: true };
}
