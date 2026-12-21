import { G } from "../model/types";
import { BUS_SLEEVE_INSET, MARKER_SPACING, markerSpots, midSleeves, sleeveRanges, subPolyline, type Box, type MarkerSpot } from "../model/wireTags";
import type { Scene, WireInfo } from "./scene";

/*
 * Wire tags on the 2D board (DESIGN-SYSTEM.md, "Wire tags"): a colour sleeve near each end of a
 * tagged wire, drawn as a casing *under* the wire so the live 0/1 colour stays on top, and a name
 * marker that sits on the wire like a cable label, clear of parts, repeated along long wires.
 */

/** Marker size in world px: small paper tags that read at the editor's normal zoom. */
export const MARKER_FONT = 8;
export const MARKER_H = 12;
const MARKER_PAD = 5;
/** Below this zoom the marker text would be under 5 screen px: hide it, the sleeves still show. */
export const MARKER_MIN_ZOOM = 0.6;

export interface WireMarker {
  text: string;
  w: number;
  h: number;
  spots: MarkerSpot[];
}

const markerCache = new WeakMap<Scene, Map<string, WireMarker>>();
const overviewCache = new WeakMap<Scene, Map<string, WireMarker>>();

/** A part's footprint plus the name above it, in world px, so a marker never covers either. */
function partBoxes(scene: Scene, w: WireInfo): Box[] {
  const boxes: Box[] = [];
  const m = 2;
  for (const p of scene.parts) {
    if (p.x1 + m < w.x0 || p.x0 - m > w.x1 || p.y1 + m < w.y0 || p.y0 - m > w.y1) continue;
    boxes.push({ x0: (p.x0 - 0.3) * G, y0: (p.y0 - 1.6) * G, x1: (p.x1 + 0.3) * G, y1: (p.y1 + 0.3) * G });
  }
  // Keep crossings and branch dots readable: a marker never sits on either.
  for (const q of [...scene.hops, ...scene.junctions]) {
    if (q.x < w.x0 - 1 || q.x > w.x1 + 1 || q.y < w.y0 - 1 || q.y > w.y1 + 1) continue;
    boxes.push({ x0: q.x * G - 5, y0: q.y * G - 5, x1: q.x * G + 5, y1: q.y * G + 5 });
  }
  return boxes;
}

/** Every named wire's markers for this scene, computed once (a scene is immutable). */
export function sceneMarkers(scene: Scene, measure: (text: string) => number, overview=false): Map<string, WireMarker> {
  const cache=overview?overviewCache:markerCache;
  let hit = cache.get(scene);
  if (hit) return hit;
  hit = new Map();
  const placed: Box[] = [];
  // One signal, one name: branches of a fan-out share their trunk, so a sibling's marker that would
  // repeat the same name close to one already placed is dropped.
  const named = new Map<string, MarkerSpot[]>();
  for (const w of scene.wires) {
    const label = w.wire.label;
    if (!label) continue;
    const avoid = partBoxes(scene, w);
    const fit = (text: string): WireMarker => {
      const scale=overview?2:1;
      const width = (Math.ceil(measure(text)) + MARKER_PAD * 2 + (overview ? MARKER_H : 0))*scale;
      const h=MARKER_H*scale;
      return { text, w: width, h, spots: markerSpots(w.px, w.cum, { w: width, h }, avoid, placed,overview?MARKER_SPACING*4:MARKER_SPACING) };
    };
    let marker = fit(label);
    // A long name on a short wire: a shortened marker beats no marker; the inspector shows it whole.
    if (!marker.spots.length && label.length > 8) marker = fit(`${label.slice(0, 6)}…`);
    const group = `${w.wire.from.part}:${w.wire.from.pin}|${marker.text}`;
    const before = named.get(group) ?? [];
    marker.spots = marker.spots.filter((spot) => before.every((other) => Math.hypot(other.x - spot.x, other.y - spot.y) > MARKER_SPACING * 0.5));
    named.set(group, [...before, ...marker.spots]);
    if (marker.spots.length) hit.set(w.wire.id, marker);
  }
  cache.set(scene, hit);
  return hit;
}

const sleeveCache = new WeakMap<WireInfo, { tag: string; label: boolean; path: Path2D }>();

/** The sleeve bands of a tagged wire as one path (ends, plus repeats along a long unnamed wire). */
export function sleevePath(w: WireInfo): Path2D {
  const cached = sleeveCache.get(w);
  const label = !!w.wire.label;
  if (cached && cached.tag === w.wire.tag && cached.label === label) return cached.path;
  const path = new Path2D();
  for (const [s0, s1] of sleeveRanges(w.len, label ? [] : midSleeves(w.len), w.width > 1 ? BUS_SLEEVE_INSET : undefined)) {
    const pts = subPolyline(w.px, w.cum, s0, s1);
    pts.forEach((p, i) => (i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y)));
  }
  sleeveCache.set(w, { tag: w.wire.tag ?? "", label, path });
  return path;
}
