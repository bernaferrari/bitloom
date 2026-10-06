import {
  deriveBoardGeometry,
  inspectBoard,
  validateBoard,
  type BoardDocument,
  type BoardPoint,
  type BoardTrack,
  type BoardVia,
} from "@signal-foundry/project-model";

export type BoardRouteDraft = Readonly<{
  id: string;
  netId: string;
  layerId: string;
  points: readonly BoardPoint[];
  tracks: readonly BoardTrack[];
  vias: readonly BoardVia[];
  widthMm: number;
}>;
export const sameBoardPoint = (a: BoardPoint, b: BoardPoint) =>
  Math.hypot(a.x - b.x, a.y - b.y) < 0.00001;
export const snapBoardPoint = (point: BoardPoint): BoardPoint => ({
  x: Math.round(point.x * 4) / 4,
  y: Math.round(point.y * 4) / 4,
});

export function boardRouteMetrics(board: BoardDocument, netId: string) {
  let copperLengthMm = 0;
  for (const track of board.tracks) {
    if (track.netId !== netId) continue;
    for (let i = 1; i < track.pointsMm.length; i++) {
      const a = track.pointsMm[i - 1]!, b = track.pointsMm[i]!;
      copperLengthMm += Math.hypot(b.x - a.x, b.y - a.y);
    }
  }
  return { copperLengthMm, viaCount: board.vias.filter((via) => via.netId === netId).length };
}

export function boardRouteLeg(a: BoardPoint, b: BoardPoint, verticalFirst = false): BoardPoint[] {
  const corner = verticalFirst ? { x: a.x, y: b.y } : { x: b.x, y: a.y };
  return [a, corner, b].filter((point, index, points) => !index || !sameBoardPoint(point, points[index - 1]!));
}

export function extendBoardRoute(draft: BoardRouteDraft, point: BoardPoint, verticalFirst = false): BoardRouteDraft {
  const last = draft.points.at(-1);
  return last ? { ...draft, points: [...draft.points, ...boardRouteLeg(last, point, verticalFirst).slice(1)] } : draft;
}

function draftTrack(draft: BoardRouteDraft): BoardTrack | undefined {
  if (draft.points.length < 2) return undefined;
  return { id: `route-preview-${draft.id}-${draft.tracks.length}`, netId: draft.netId,
    copperLayerId: draft.layerId, pointsMm: draft.points, widthMm: draft.widthMm };
}

/** A layer transition is explicit copper plus a plated via; it never infers connectivity from Z. */
export function changeBoardRouteLayer(draft: BoardRouteDraft, layerId: string): BoardRouteDraft {
  if (draft.layerId === layerId) return draft;
  const point = draft.points.at(-1);
  if (!point) return draft;
  const previousVia = draft.vias.at(-1);
  if (draft.points.length === 1 && previousVia && sameBoardPoint(previousVia.positionMm, point) &&
    previousVia.endCopperLayerId === draft.layerId) {
    if (previousVia.startCopperLayerId !== layerId) return { ...draft, layerId,
      vias: [...draft.vias.slice(0, -1), { ...previousVia, endCopperLayerId: layerId }] };
    const previousTrack = draft.tracks.at(-1);
    const restoreTrack = previousTrack?.copperLayerId === layerId && sameBoardPoint(previousTrack.pointsMm.at(-1)!, point);
    return { ...draft, layerId, vias: draft.vias.slice(0, -1),
      tracks: restoreTrack ? draft.tracks.slice(0, -1) : draft.tracks,
      points: restoreTrack ? previousTrack.pointsMm : [point] };
  }
  const track = draftTrack(draft);
  return { ...draft, layerId, points: [point], tracks: [...draft.tracks, ...(track ? [track] : [])],
    vias: [...draft.vias, { id: `via-preview-${draft.id}-${draft.vias.length}`, netId: draft.netId,
      positionMm: point, startCopperLayerId: draft.layerId, endCopperLayerId: layerId,
      drillDiameterMm: 0.3, padDiameterMm: 0.7 }] };
}

export function boardRouteCandidate(board: BoardDocument, draft: BoardRouteDraft): BoardDocument {
  const track = draftTrack(draft);
  return { ...board, tracks: [...board.tracks, ...draft.tracks, ...(track ? [track] : [])], vias: [...board.vias, ...draft.vias] };
}

/** Check the new copper, while retaining unrelated existing issues for inspection. */
export function boardRouteProblems(board: BoardDocument, draft: BoardRouteDraft): string[] {
  if (!board.nets.some((net) => net.id === draft.netId)) return ["Choose a known board net"];
  if ([...draft.tracks, ...draft.vias].some((item) => item.netId !== draft.netId)) return ["All route copper must belong to the selected net"];
  const candidate = boardRouteCandidate(board, draft);
  const structural = validateBoard(candidate);
  if (!structural.ok) return structural.error.map((issue) => issue.message);
  const newIds = new Set([...candidate.tracks.slice(board.tracks.length), ...draft.vias].map((item) => item.id));
  return inspectBoard(candidate).issues.filter((issue) => issue.code !== "unrouted" &&
    issue.severity === "error" && issue.objectIds.some((id) => newIds.has(id))).map((issue) => issue.message);
}

export function commitBoardRoute(board: BoardDocument, draft: BoardRouteDraft): BoardDocument | null {
  if (boardRouteProblems(board, draft).length) return null;
  const candidate = boardRouteCandidate(board, draft);
  if (candidate.tracks.length === board.tracks.length) return null;
  const first = draft.tracks[0]?.pointsMm[0] ?? draft.vias[0]?.positionMm ?? draft.points[0];
  const last = draft.points.at(-1);
  if (!first || !last || sameBoardPoint(first, last)) return null;
  const pads = deriveBoardGeometry(board).pads.filter((pad) => pad.netId === draft.netId);
  const firstLayer = draft.tracks[0]?.copperLayerId ?? draft.vias[0]?.startCopperLayerId ?? draft.layerId;
  const starts = pads.filter((pad) => sameBoardPoint(pad.positionMm, first) && pad.copperLayerIds.includes(firstLayer));
  const ends = pads.filter((pad) => sameBoardPoint(pad.positionMm, last) && pad.copperLayerIds.includes(draft.layerId));
  if (!starts.length || !ends.length || !starts.some((start) => ends.some((end) =>
    start.deviceId !== end.deviceId || start.packagePin !== end.packagePin))) return null;
  const unique = (kind: string) => `${kind}-${crypto.randomUUID()}`;
  return { ...candidate,
    tracks: candidate.tracks.map((track, index) => index < board.tracks.length ? track : { ...track, id: unique("track") }),
    vias: candidate.vias.map((via, index) => index < board.vias.length ? via : { ...via, id: unique("via") }) };
}

/** Preview a small bounded set of orthogonal routes; return only a checked route. */
export function assistBoardRoute(board: BoardDocument, netId: string, layerId: string): BoardRouteDraft | null {
  if (!validateBoard(board).ok || inspectBoard(board).connectivity.find((item) => item.netId === netId)?.connected) return null;
  const geometry = deriveBoardGeometry(board);
  const net = board.nets.find((item) => item.id === netId);
  if (!net || net.pins.length !== 2) return null;
  const pads = net.pins.map((pin) => geometry.pads.find((pad) => pad.deviceId === pin.deviceId && pad.packagePin === pin.packagePin));
  const [first, last] = pads;
  if (!first || !last || !first.copperLayerIds.includes(layerId) || !last.copperLayerIds.includes(layerId)) return null;
  const start: BoardRouteDraft = { id: crypto.randomUUID(), netId, layerId, points: [first.positionMm], tracks: [], vias: [], widthMm: Math.max(0.3, board.rules.minTrackWidthMm) };
  for (const vertical of [false, true]) {
    const direct = extendBoardRoute(start, last.positionMm, vertical);
    if (!boardRouteProblems(board, direct).length) return direct;
  }
  for (const layer of board.stackup.filter((item) => item.kind === "copper" && item.id !== layerId)) {
    for (const axis of ["x", "y"] as const) {
      const direction = Math.sign(last.positionMm[axis] - first.positionMm[axis]) || 1;
      const nearStart = { ...first.positionMm, [axis]: first.positionMm[axis] + direction * 2 };
      const nearEnd = { ...last.positionMm, [axis]: last.positionMm[axis] - direction * 2 };
      let candidate = changeBoardRouteLayer(extendBoardRoute(start, nearStart), layer.id);
      candidate = changeBoardRouteLayer(extendBoardRoute(candidate, nearEnd), layerId);
      candidate = extendBoardRoute(candidate, last.positionMm);
      if (!boardRouteProblems(board, candidate).length) return candidate;
    }
  }
  return null;
}
