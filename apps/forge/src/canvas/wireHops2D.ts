import type { Vec } from "../model/types";
import { roundedPath } from "../model/geometry";
import { bridgePolyline, crossingSpans, roundWirePolyline } from "../model/wireCrossings";

export const WIRE_BEND = 12;
const RADIUS = 6;
const HEIGHT = 5;

export interface WirePath2D {
  points: Vec[];
  path: string;
  /** The same elevated spans, redrawn last so the crossing underneath stays visually separate. */
  bridges: Vec[][];
}

const projected = (points: ReturnType<typeof bridgePolyline>): Vec[] => points.map((point) => ({ x: point.x, y: point.y - point.lift }));
const pathOf = (points: Vec[]) => points.map((point, index) => `${index ? "L" : "M"}${point.x} ${point.y}`).join(" ");

/** One schematic centerline for paint, selection, picking and both signal animation layers. */
export function wirePath2D(points: Vec[], hops: Vec[], square: readonly Vec[] = []): WirePath2D {
  const sharp = square.length ? (p: Vec) => square.some((q) => Math.abs(q.x - p.x) < 1e-6 && Math.abs(q.y - p.y) < 1e-6) : undefined;
  if (!hops.length) return { points, path: roundedPath(points, WIRE_BEND, sharp), bridges: [] };
  const rounded = roundWirePolyline(points, hops, WIRE_BEND, 6, sharp);
  const spans = crossingSpans(rounded, hops, RADIUS);
  const displayed = projected(bridgePolyline(rounded, spans, HEIGHT));
  const bridges = spans.map((span) => projected(bridgePolyline([{ x: span.x0, y: span.y }, { x: span.x1, y: span.y }], [span], HEIGHT)));
  return { points: displayed, path: pathOf(displayed), bridges };
}
