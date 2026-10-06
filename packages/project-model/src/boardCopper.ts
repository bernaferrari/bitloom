import type { BoardGeometry, BoardPinRef, BoardPoint } from "./boardTypes";
import { distance, padPolygon, pointInPolygon, pointSegmentDistance, polygonEdges, segmentDistance } from "./boardMath";

export type CopperShape = Readonly<{
  objectId: string;
  netId?: string;
  layerIds: readonly string[];
  pin?: BoardPinRef;
  hole?: Readonly<{ center: BoardPoint; radius: number }>;
  shape: Readonly<{ kind: "circle"; center: BoardPoint; radius: number }> |
    Readonly<{ kind: "segment"; a: BoardPoint; b: BoardPoint; radius: number }> |
    Readonly<{ kind: "polygon"; points: readonly BoardPoint[] }>;
}>;

export function copperShapes(geometry: BoardGeometry): readonly CopperShape[] {
  return [
    ...geometry.pads.map((pad): CopperShape => ({
      objectId: pad.id, ...(pad.netId ? { netId: pad.netId } : {}), layerIds: pad.copperLayerIds,
      pin: { deviceId: pad.deviceId, packagePin: pad.packagePin },
      ...(pad.drillDiameterMm === undefined ? {} : { hole: { center: pad.positionMm, radius: pad.drillDiameterMm / 2 } }),
      shape: pad.shape === "circle"
        ? { kind: "circle", center: pad.positionMm, radius: pad.sizeMm.x / 2 }
        : { kind: "polygon", points: padPolygon(pad) },
    })),
    ...geometry.vias.map((via): CopperShape => ({ objectId: via.id, netId: via.netId,
      layerIds: via.copperLayerIds, hole: { center: via.positionMm, radius: via.drillDiameterMm / 2 },
      shape: { kind: "circle", center: via.positionMm, radius: via.padDiameterMm / 2 } })),
    ...geometry.tracks.flatMap((track) => track.pointsMm.slice(1).map((point, index): CopperShape => ({
      objectId: track.id, netId: track.netId, layerIds: [track.copperLayerId],
      shape: { kind: "segment", a: track.pointsMm[index]!, b: point, radius: track.widthMm / 2 },
    }))),
  ];
}

export function shareCopperLayer(a: CopperShape, b: CopperShape): boolean {
  return a.layerIds.some((id) => b.layerIds.includes(id));
}

function pointPolygonDistance(point: BoardPoint, points: readonly BoardPoint[]): number {
  if (pointInPolygon(point, points)) return 0;
  return Math.min(...polygonEdges(points).map(([a, b]) => pointSegmentDistance(point, a, b)));
}

/** Negative distance means overlapping copper; different copper layers never call this function. */
function outerDistance(first: CopperShape, second: CopperShape): number {
  const a = first.shape;
  const b = second.shape;
  if (a.kind === "circle" && b.kind === "circle") return distance(a.center, b.center) - a.radius - b.radius;
  if (a.kind === "segment" && b.kind === "segment") return segmentDistance(a.a, a.b, b.a, b.b) - a.radius - b.radius;
  if (a.kind === "circle" && b.kind === "segment") return pointSegmentDistance(a.center, b.a, b.b) - a.radius - b.radius;
  if (a.kind === "segment" && b.kind === "circle") return outerDistance(second, first);
  if (a.kind === "circle" && b.kind === "polygon") return pointPolygonDistance(a.center, b.points) - a.radius;
  if (a.kind === "polygon" && b.kind === "circle") return outerDistance(second, first);
  if (a.kind === "segment" && b.kind === "polygon") {
    if (pointInPolygon(a.a, b.points) || pointInPolygon(a.b, b.points)) return -a.radius;
    return Math.min(...polygonEdges(b.points).map(([c, d]) => segmentDistance(a.a, a.b, c, d))) - a.radius;
  }
  if (a.kind === "polygon" && b.kind === "segment") return outerDistance(second, first);
  if (a.kind === "polygon" && b.kind === "polygon") {
    if (pointInPolygon(a.points[0]!, b.points) || pointInPolygon(b.points[0]!, a.points)) return 0;
    return Math.min(...polygonEdges(a.points).flatMap(([c, d]) =>
      polygonEdges(b.points).map(([e, f]) => segmentDistance(c, d, e, f))));
  }
  return Infinity;
}

function holeDistance(item: CopperShape, hole: NonNullable<CopperShape["hole"]>): number {
  const shape = item.shape;
  const extent = shape.kind === "circle" ? distance(shape.center, hole.center) + shape.radius
    : shape.kind === "segment" ? Math.max(distance(shape.a, hole.center), distance(shape.b, hole.center)) + shape.radius
    : Math.max(...shape.points.map((point) => distance(point, hole.center)));
  return hole.radius - extent;
}

export function copperDistance(first: CopperShape, second: CopperShape): number {
  // A conductor entirely inside a drilled void does not touch the surrounding annulus.
  return Math.max(outerDistance(first, second),
    first.hole ? holeDistance(second, first.hole) : -Infinity,
    second.hole ? holeDistance(first, second.hole) : -Infinity);
}

export function edgeDistance(item: CopperShape, outline: readonly BoardPoint[]): number {
  const shape = item.shape;
  const edges = polygonEdges(outline);
  if (shape.kind === "circle") {
    const gap = Math.min(...edges.map(([a, b]) => pointSegmentDistance(shape.center, a, b))) - shape.radius;
    return pointInPolygon(shape.center, outline) ? gap : -gap - shape.radius * 2;
  }
  if (shape.kind === "segment") {
    if (!pointInPolygon(shape.a, outline) || !pointInPolygon(shape.b, outline)) return -Infinity;
    return Math.min(...edges.map(([a, b]) => segmentDistance(shape.a, shape.b, a, b))) - shape.radius;
  }
  if (shape.points.some((point) => !pointInPolygon(point, outline))) return -Infinity;
  return Math.min(...polygonEdges(shape.points).flatMap(([a, b]) => edges.map(([c, d]) => segmentDistance(a, b, c, d))));
}
