import {
  deriveBoardGeometry,
  inspectBoard,
  type BoardDevice,
  type BoardDocument,
  type BoardPoint,
} from "@signal-foundry/project-model";

export interface BoardDevicePlacementDraft {
  deviceId: string;
  xMm: string;
  yMm: string;
  rotationDeg: string;
}

export type BoardDevicePlacementProblem = "device" | "number" | "grid" | "rotation" | "outline";

const EPSILON = 1e-7;
export const parseDevicePlacementNumber = (raw: string) => {
  const value = raw.trim().replace(",", ".");
  return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(value) ? Number(value) : NaN;
};
export const normalizeDeviceRotation = (rotation: number) => ((rotation % 360) + 360) % 360;
export const snapDevicePosition = (point: BoardPoint): BoardPoint => ({
  x: Math.round(point.x * 4) / 4,
  y: Math.round(point.y * 4) / 4,
});

export function createDevicePlacementDraft(device: BoardDevice): BoardDevicePlacementDraft {
  return {
    deviceId: device.id,
    xMm: String(device.positionMm.x),
    yMm: String(device.positionMm.y),
    rotationDeg: String(normalizeDeviceRotation(device.rotationDeg)),
  };
}

const cross = (a: BoardPoint, b: BoardPoint) => a.x * b.y - a.y * b.x;
const difference = (a: BoardPoint, b: BoardPoint): BoardPoint => ({ x: a.x - b.x, y: a.y - b.y });
const edges = (polygon: readonly BoardPoint[]) =>
  polygon.map((point, index) => [point, polygon[(index + 1) % polygon.length]!] as const);
const distanceToSegment = (point: BoardPoint, a: BoardPoint, b: BoardPoint) => {
  const delta = difference(b, a);
  const length = delta.x * delta.x + delta.y * delta.y;
  const offset = difference(point, a);
  const t = length
    ? Math.max(0, Math.min(1, (offset.x * delta.x + offset.y * delta.y) / length))
    : 0;
  return Math.hypot(point.x - a.x - t * delta.x, point.y - a.y - t * delta.y);
};
function inside(point: BoardPoint, outline: readonly BoardPoint[]) {
  let result = false;
  for (const [a, b] of edges(outline)) {
    if (distanceToSegment(point, a, b) <= EPSILON) return true;
    if (
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    )
      result = !result;
  }
  return result;
}

/** Split at every outline intersection: corner-only checks miss concave board cutouts. */
function segmentInside(a: BoardPoint, b: BoardPoint, outline: readonly BoardPoint[]) {
  const delta = difference(b, a);
  const length = delta.x * delta.x + delta.y * delta.y;
  const splits = [0, 1];
  for (const [c, d] of edges(outline)) {
    const edge = difference(d, c),
      offset = difference(c, a);
    const denominator = cross(delta, edge);
    if (Math.abs(denominator) > EPSILON) {
      const t = cross(offset, edge) / denominator,
        u = cross(offset, delta) / denominator;
      if (t > 0 && t < 1 && u >= -EPSILON && u <= 1 + EPSILON) splits.push(t);
    } else if (length && Math.abs(cross(offset, delta)) <= EPSILON) {
      for (const point of [c, d]) {
        const relative = difference(point, a);
        const t = (relative.x * delta.x + relative.y * delta.y) / length;
        if (t > 0 && t < 1) splits.push(t);
      }
    }
  }
  splits.sort((first, second) => first - second);
  return splits.slice(1).every((value, index) => {
    const t = (value + splits[index]!) / 2;
    return inside({ x: a.x + t * delta.x, y: a.y + t * delta.y }, outline);
  });
}

function rectangle(center: BoardPoint, width: number, depth: number, rotation: number) {
  const radians = (rotation * Math.PI) / 180;
  const cosine = Math.cos(radians),
    sine = Math.sin(radians);
  return [
    { x: -width / 2, y: -depth / 2 },
    { x: width / 2, y: -depth / 2 },
    { x: width / 2, y: depth / 2 },
    { x: -width / 2, y: depth / 2 },
  ].map((point) => ({
    x: center.x + point.x * cosine - point.y * sine,
    y: center.y + point.x * sine + point.y * cosine,
  }));
}
const rectangleInside = (points: readonly BoardPoint[], outline: readonly BoardPoint[]) =>
  points.every((point) => inside(point, outline)) &&
  edges(points).every(([a, b]) => segmentInside(a, b, outline));

function deviceInside(board: BoardDocument, deviceId: string) {
  const geometry = deriveBoardGeometry(board);
  const body = geometry.bodies.find((item) => item.deviceId === deviceId)!;
  if (
    !rectangleInside(
      rectangle(body.positionMm, body.widthMm, body.depthMm, body.rotationDeg),
      board.outlineMm,
    )
  )
    return false;
  return geometry.pads
    .filter((pad) => pad.deviceId === deviceId)
    .every((pad) =>
      pad.shape === "circle"
        ? inside(pad.positionMm, board.outlineMm) &&
          edges(board.outlineMm).every(
            ([a, b]) => distanceToSegment(pad.positionMm, a, b) + EPSILON >= pad.sizeMm.x / 2,
          )
        : rectangleInside(
            rectangle(pad.positionMm, pad.sizeMm.x, pad.sizeMm.y, pad.rotationDeg),
            board.outlineMm,
          ),
    );
}

/** Copper stays fixed. A moved package must never manufacture an invisible reroute. */
export function previewDevicePlacement(board: BoardDocument, draft: BoardDevicePlacementDraft) {
  const problems: BoardDevicePlacementProblem[] = [];
  const device = board.devices.find((item) => item.id === draft.deviceId);
  if (!device)
    return {
      problems: ["device"] as BoardDevicePlacementProblem[],
      changed: false,
      needsRouteReview: false,
    };
  const x = parseDevicePlacementNumber(draft.xMm),
    y = parseDevicePlacementNumber(draft.yMm),
    degrees = parseDevicePlacementNumber(draft.rotationDeg);
  if (![x, y, degrees].every(Number.isFinite)) problems.push("number");
  else {
    if (![x, y].every((value) => Number.isSafeInteger(value * 4))) problems.push("grid");
    if (!Number.isSafeInteger(degrees / 90)) problems.push("rotation");
  }
  if (problems.length) return { problems, changed: false, needsRouteReview: false };
  const rotationDeg = normalizeDeviceRotation(degrees);
  const changed =
    x !== device.positionMm.x ||
    y !== device.positionMm.y ||
    rotationDeg !== normalizeDeviceRotation(device.rotationDeg);
  const candidate: BoardDocument = {
    ...board,
    devices: board.devices.map((item) =>
      item.id === device.id ? { ...item, positionMm: { x, y }, rotationDeg } : item,
    ),
  };
  if (!deviceInside(candidate, device.id)) problems.push("outline");
  const copperIds = new Set([...board.tracks, ...board.vias].map((item) => item.id));
  const needsRouteReview =
    changed &&
    inspectBoard(board).connectivity.some((net) =>
      net.islands.some(
        (island) =>
          island.pins.some((pin) => pin.deviceId === device.id) &&
          island.objectIds.some((id) => copperIds.has(id)),
      ),
    );
  return { candidate, problems, changed, needsRouteReview };
}
