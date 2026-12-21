import { G, type Vec } from "../model/types";
import { WIRE_BEND } from "./wireHops2D";

export const CLOCK_TICK_WIDTH = 6.2;
export const CLOCK_SPACING = 2 * G;

// A clock tick next to a fork looks like an extra branch. Split the dashed
// runs around those ticks, keeping the rest aligned across overlapping routes.
export function clockClearances(junctions: readonly Vec[], crossings: readonly Vec[]) {
  const rows = new Map<number, number[]>();
  const columns = new Map<number, number[]>();
  function block(lines: Map<number, number[]>, line: number, pos: number) {
    const ticks = lines.get(line) ?? [];
    const tick = Math.round((pos - G / 2) / CLOCK_SPACING) * CLOCK_SPACING + G / 2;
    ticks.push(tick);
    lines.set(line, ticks);
  }
  for (const nodes of [junctions, crossings]) {
    for (const { x, y } of nodes) {
      block(rows, y * G, x * G);
      block(columns, x * G, y * G);
    }
  }
  for (const lines of [rows, columns]) {
    for (const ticks of lines.values()) ticks.sort((a, b) => a - b);
  }
  return { rows, columns };
}

// Place the short clock ticks halfway between possible crossing points.
// Use a common phase for every branch, even when the route runs backwards.
export function addClockRuns(
  path: Pick<Path2D, "moveTo" | "lineTo">,
  points: readonly Vec[],
  clearances?: ReturnType<typeof clockClearances>,
) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!,
      b = points[i]!;
    const horizontal = a.y === b.y;
    const start = horizontal ? a.x : a.y;
    const end = horizontal ? b.x : b.y;
    const from = start + Math.sign(end - start) * (i === 1 ? 4 : WIRE_BEND + 1);
    const to = end - Math.sign(end - start) * (i === points.length - 1 ? 4 : WIRE_BEND + 1);
    if ((end - start) * (to - from) <= 0) continue;
    const phase = G / 2 - 0.5;
    let first = Math.ceil((Math.min(from, to) - phase) / CLOCK_SPACING) * CLOCK_SPACING + phase;
    const last = Math.max(from, to);
    const draw = (until: number) => {
      if (first + 1 > until) return;
      path.moveTo(horizontal ? first : a.x, horizontal ? a.y : first);
      path.lineTo(horizontal ? until : a.x, horizontal ? a.y : until);
    };
    const blocked = horizontal ? clearances?.rows.get(a.y) : clearances?.columns.get(a.x);
    if (blocked) {
      for (const center of blocked) {
        if (center < first) continue;
        if (center > last) break;
        draw(center - 0.5);
        first = center - 0.5 + CLOCK_SPACING;
      }
    }
    draw(last);
  }
}

// Space for the upper wire when there is no room for a full tunnel.
export function crossingCut(
  x: number,
  over: number,
  under: number,
  clock: boolean | undefined,
  camera: { x: number; zoom: number },
  dpr: number,
) {
  const scale = camera.zoom * dpr;
  const gap = Math.min(G / 3, Math.max(2, over * 1.25, 2 / camera.zoom));
  // The cut and the repaint share *exact* pixel edges. Fractional clipping
  // otherwise leaves seams running across every strand of a ribbon.
  const radius = (clock ? CLOCK_TICK_WIDTH : under) / 2;
  const x0 = Math.floor((x - radius - camera.x) * scale) - 1;
  const x1 = Math.ceil((x + radius - camera.x) * scale) + 1;
  return {
    left: camera.x + x0 / scale,
    width: (x1 - x0) / scale,
    depth: over / 2 + Math.min(gap * 0.55, 1.45 / camera.zoom),
  };
}

// Include the rim in the clearance check, even on a one-bit wire.
export const tunnelLipDepth = (zoom: number) => Math.min(1.75, 3 / zoom);

// Fit each end independently to the straight part of the vertical run.
// The path and cut are in world pixels. Scene junctions are in grid units.
export function fitTunnel(
  points: readonly Vec[],
  x: number,
  y: number,
  core: number,
  zoom: number,
  junctions: readonly Vec[] = [],
) {
  const depth = core + Math.min(G * 0.35, 5 / zoom);
  const setback = Math.min(3, 4.8 / zoom);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!,
      b = points[i]!;
    if (a.x !== x || b.x !== x || y <= Math.min(a.y, b.y) || y >= Math.max(a.y, b.y)) continue;

    // A short adjoining segment limits the bend radius. Keep the full
    // setback at a terminal so the lip doesn't touch the pin.
    const bend = Math.min(WIRE_BEND, Math.abs(b.y - a.y) / 2);
    const before = points[i - 2];
    const after = points[i + 1];
    const atA = before ? Math.min(bend, Math.abs(a.x - before.x) / 2) : bend;
    const atB = after ? Math.min(bend, Math.abs(b.x - after.x) / 2) : bend;
    const start = a.y < b.y ? a.y + atA : b.y + atB;
    const end = a.y < b.y ? b.y - atB : a.y - atA;
    const top = Math.max(y - depth, start + setback);
    const bottom = Math.min(y + depth, end - setback);
    // If a mouth would touch the crossing, leave a simple clearance gap.
    const clearance = core + tunnelLipDepth(zoom);
    if (y - top < clearance || bottom - y < clearance) return null;
    // A fork can share this trunk but round off on another route. Its
    // curve can start a full bend radius before the junction itself.
    if (junctions.some((j) => j.x * G === x && j.y * G > top - WIRE_BEND && j.y * G < bottom + WIRE_BEND)) return null;
    return { top, bottom };
  }
  return null;
}

export interface Tunnel {
  wire: string;
  x: number;
  top: number;
  bottom: number;
  radius: number;
  color: string;
  active: boolean;
  left: number;
  width: number;
}

// One entrance and exit across a bundle. Never hide a branch or a bend.
export function groupTunnels(
  spans: Tunnel[],
  zoom: number,
  routes: ReadonlyMap<string, { pts: readonly Vec[] }>,
  junctions: readonly Vec[],
) {
  const grouped: Tunnel[] = [];
  spans.sort((a, b) => a.x - b.x || a.top - b.top);
  for (const next of spans) {
    const prev = grouped.at(-1);
    if (
      prev &&
      prev.x === next.x &&
      prev.wire === next.wire &&
      next.top - prev.bottom <= Math.min(G * 1.5, 48 / zoom) &&
      !junctions.some((p) => p.x * G === next.x && p.y * G >= prev.bottom && p.y * G <= next.top)
    ) {
      const pts = routes.get(next.wire)!.pts;
      if (
        pts.some((a, i) => {
          const b = pts[i + 1];
          return (
            b &&
            a.x * G === next.x &&
            a.x === b.x &&
            Math.min(a.y, b.y) * G <= prev.top &&
            Math.max(a.y, b.y) * G >= next.bottom
          );
        })
      ) {
        prev.bottom = Math.max(prev.bottom, next.bottom);
        continue;
      }
    }
    grouped.push({ ...next });
  }
  return grouped;
}
