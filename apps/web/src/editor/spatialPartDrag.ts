import type { Scene, RenderComponent, RenderPin } from "@signal-foundry/renderer";
import type { SpatialEndpoint, SpatialScene, SpatialWire } from "@signal-foundry/renderer/spatial";
import type { SpatialPartMove } from "./studioSpatialActions";
import { moveTerminal } from "./document/connectedMovement";
import { terminalLead } from "./wiring/terminalLead";

type Point = Readonly<{ x: number; y: number }>;
type Session = {
  pointerId: number;
  layerId: string;
  screen: Point;
  world: Point;
  grid: number;
  moving: boolean;
  delta: Point;
  parts: readonly SpatialPartMove[];
};
type Ports = Readonly<{
  getScene: () => Scene;
  canMovePart: (id: string) => boolean;
  screenToPlane: (point: Point, layerId: string) => Point | null;
  selectPart: (id: string) => void;
  commit: (moves: readonly SpatialPartMove[]) => boolean;
  changed: () => void;
}>;

const finite = (point: Point) => Number.isFinite(point.x) && Number.isFinite(point.y);

/** Retains original poses; visual motion never writes to the document. */
export function createSpatialPartDrag(ports: Ports) {
  let session: Session | null = null;
  function valid(current: Session, scene = ports.getScene()) {
    const parts = new Map(scene.components.map((part) => [part.id, part]));
    return current.parts.every((move) => {
      const part = parts.get(move.componentId);
      return (
        !!part &&
        ports.canMovePart(part.id) &&
        part.x === move.from.x &&
        part.y === move.from.y &&
        (part.layerId ?? "L0") === (move.from.layerId ?? "L0")
      );
    });
  }
  function cancel() {
    if (!session) return;
    session = null;
    ports.changed();
  }
  return {
    owns: (id?: number) => !!session && (id === undefined || session.pointerId === id),
    state: () => (session ? (session.moving ? "moving" : "pending") : "idle"),
    delta: () => (session?.moving ? session.delta : null),
    cancel,
    reconcile(scene: Scene) {
      if (session && !valid(session, scene)) cancel();
    },
    begin(pointerId: number, point: Point, componentId: string): boolean {
      const scene = ports.getScene();
      const part = scene.components.find((candidate) => candidate.id === componentId);
      if (
        !finite(point) ||
        !part ||
        part.ghost ||
        part.typeId === "C-CONTRACT" ||
        !ports.canMovePart(part.id)
      )
        return false;
      const layerId = part.layerId ?? "L0";
      const world = ports.screenToPlane(point, layerId);
      if (!world || !finite(world)) return false;
      const chosen = part.selected
        ? scene.components.filter((candidate) => candidate.selected)
        : [part];
      const parts = chosen
        .filter(
          (candidate) =>
            !candidate.ghost &&
            candidate.typeId !== "C-CONTRACT" &&
            ports.canMovePart(candidate.id),
        )
        .map((candidate) => ({
          componentId: candidate.id,
          from: {
            x: candidate.x,
            y: candidate.y,
            ...(candidate.layerId ? { layerId: candidate.layerId } : {}),
          },
          to: { x: candidate.x, y: candidate.y },
        }));
      if (!parts.length) return false;
      if (!part.selected) ports.selectPart(part.id);
      session = {
        pointerId,
        layerId,
        screen: point,
        world,
        grid: Number.isFinite(scene.gridSize) && scene.gridSize > 0 ? scene.gridSize : 10,
        moving: false,
        delta: { x: 0, y: 0 },
        parts,
      };
      ports.changed();
      return true;
    },
    move(pointerId: number, point: Point): void {
      const current = session;
      if (!current || current.pointerId !== pointerId) return;
      if (!finite(point) || !valid(current)) {
        cancel();
        return;
      }
      if (!current.moving && Math.hypot(point.x - current.screen.x, point.y - current.screen.y) < 5)
        return;
      const world = ports.screenToPlane(point, current.layerId);
      if (!world || !finite(world)) {
        cancel();
        return;
      }
      const delta = {
        x: Math.round((world.x - current.world.x) / current.grid) * current.grid,
        y: Math.round((world.y - current.world.y) / current.grid) * current.grid,
      };
      if (current.moving && delta.x === current.delta.x && delta.y === current.delta.y) return;
      current.moving = true;
      current.delta = delta;
      ports.changed();
    },
    end(pointerId: number): boolean {
      const current = session;
      if (!current || current.pointerId !== pointerId) return false;
      const permitted = valid(current);
      cancel();
      if (current.moving && permitted && (current.delta.x || current.delta.y))
        ports.commit(
          current.parts.map((part) => ({
            ...part,
            to: { x: part.from.x + current.delta.x, y: part.from.y + current.delta.y },
          })),
        );
      return true;
    },
    preview(scene: SpatialScene): SpatialScene {
      return session?.moving
        ? previewSpatialPartMoves(scene, session.parts, session.delta, ports.getScene().junctions)
        : scene;
    },
  };
}

export function previewSpatialPartMoves(
  scene: SpatialScene,
  moves: readonly SpatialPartMove[],
  delta: Point,
  junctions: readonly Point[] = [],
): SpatialScene {
  if (!delta.x && !delta.y) return scene;
  const moved = new Set(moves.map((move) => move.componentId));
  const components = scene.components.map((part) =>
    moved.has(part.id)
      ? {
          ...part,
          x: part.x + delta.x,
          y: part.y + delta.y,
          ...(part.pins
            ? { pins: part.pins.map((pin) => ({ ...pin, x: pin.x + delta.x, y: pin.y + delta.y })) }
            : {}),
        }
      : part,
  );
  const originals = new Map(scene.components.map((part) => [part.id, part]));
  const updated = new Map(components.map((part) => [part.id, part]));
  // Match the shared command adapter's terminal stretching, including legacy
  // routes and fixed junctions. A selected group does not move interior bends.
  const { wires, byPart } = indexAttachedRoutes(scene.wires, moves, originals);
  const terminals = terminalAnchors(wires, junctions);
  for (const move of moves) {
    const before = originals.get(move.componentId);
    const after = updated.get(move.componentId);
    if (!before || !after) continue;
    const changes: { index: number; before: SpatialWire; after: SpatialWire }[] = [];
    for (const index of byPart.get(move.componentId) ?? []) {
      const wire = wires[index]!;
      const route = previewAttachedRoute(wire, before, after, terminals.anchors);
      if (route !== wire) changes.push({ index, before: wire, after: route });
    }
    // The command adapter captures anchors before updating this part's routes.
    for (const change of changes) {
      terminals.replace(change.before, change.after);
      wires[change.index] = change.after;
    }
  }
  return { ...scene, components, wires };
}

/** Each attached wire is visited at most once per terminal, including groups. */
function indexAttachedRoutes(
  routes: readonly SpatialWire[],
  moves: readonly SpatialPartMove[],
  parts: ReadonlyMap<string, RenderComponent>,
) {
  type Candidate = { endpoint: SpatialEndpoint; point: Point; order: number };
  const pins = new Map<string, Candidate[]>();
  const key = (layer: string, x: number, y: number) => `${layer}|${x}|${y}`;
  moves.forEach((move, order) => {
    const part = parts.get(move.componentId);
    for (const pin of part?.pins ?? []) {
      if (!pin.id || !finite(pin)) continue;
      const bucket = key(part!.layerId ?? "L0", Math.floor(pin.x * 100), Math.floor(pin.y * 100));
      const candidates = pins.get(bucket) ?? [];
      candidates.push({ endpoint: { componentId: part!.id, pinId: pin.id }, point: pin, order });
      pins.set(bucket, candidates);
    }
  });
  const infer = (wire: SpatialWire, point: Point): SpatialEndpoint | undefined => {
    let result: Candidate | undefined;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++) {
        const candidates = pins.get(
          key(wire.layerId ?? "L0", Math.floor(point.x * 100) + dx, Math.floor(point.y * 100) + dy),
        );
        const candidate = candidates?.find(
          (pin) => Math.abs(pin.point.x - point.x) < 0.01 && Math.abs(pin.point.y - point.y) < 0.01,
        );
        if (candidate && (!result || candidate.order < result.order)) result = candidate;
      }
    return result?.endpoint;
  };
  const byPart = new Map<string, Set<number>>();
  const wires = routes.map((wire, index) => {
    if (wire.points.length < 2) return wire;
    const start = wire.start ?? infer(wire, wire.points[0]!);
    const end = wire.end ?? infer(wire, wire.points.at(-1)!);
    for (const endpoint of [start, end])
      if (endpoint) {
        const attached = byPart.get(endpoint.componentId) ?? new Set<number>();
        attached.add(index);
        byPart.set(endpoint.componentId, attached);
      }
    return (!wire.start && start) || (!wire.end && end)
      ? { ...wire, ...(start ? { start } : {}), ...(end ? { end } : {}) }
      : wire;
  });
  return { wires, byPart };
}

function terminalAnchors(wires: readonly SpatialWire[], junctions: readonly Point[]) {
  const counts = new Map<string, number>(),
    anchors = new Set<string>();
  const update = (point: Point, delta: number) => {
    const key = `${point.x},${point.y}`,
      count = (counts.get(key) ?? 0) + delta;
    if (count > 0) {
      counts.set(key, count);
      anchors.add(key);
    } else {
      counts.delete(key);
      anchors.delete(key);
    }
  };
  const ends = (wire: SpatialWire, delta: number) => {
    if (wire.points.length < 2) return;
    update(wire.points[0]!, delta);
    update(wire.points.at(-1)!, delta);
  };
  for (const point of junctions) update(point, 1);
  for (const wire of wires) ends(wire, 1);
  return {
    anchors,
    replace(before: SpatialWire, after: SpatialWire) {
      ends(before, -1);
      ends(after, 1);
    },
  };
}

function pinNormal(part: RenderComponent, pin: RenderPin): Point {
  const rotation = part.rotation ?? 0;
  const swapped = rotation === 90 || rotation === 270;
  const width = swapped ? part.height : part.width,
    height = swapped ? part.width : part.height;
  const local = { x: pin.x - part.x, y: pin.y - part.y };
  const offset =
    rotation === 90
      ? { x: local.y, y: height - local.x }
      : rotation === 180
        ? { x: width - local.x, y: height - local.y }
        : rotation === 270
          ? { x: width - local.y, y: local.x }
          : local;
  const edge = [
    { distance: Math.abs(offset.x), x: -1, y: 0 },
    { distance: Math.abs(width - offset.x), x: 1, y: 0 },
    { distance: Math.abs(offset.y), x: 0, y: -1 },
    { distance: Math.abs(height - offset.y), x: 0, y: 1 },
  ].sort((a, b) => a.distance - b.distance)[0]!;
  return rotation === 90
    ? { x: -edge.y, y: edge.x }
    : rotation === 180
      ? { x: -edge.x, y: -edge.y }
      : rotation === 270
        ? { x: edge.y, y: -edge.x }
        : { x: edge.x, y: edge.y };
}

function previewAttachedRoute(
  wire: SpatialWire,
  before: RenderComponent,
  after: RenderComponent,
  anchors: ReadonlySet<string>,
): SpatialWire {
  if (wire.points.length < 2) return wire;
  let points = wire.points.map((point) => ({ ...point }));
  const endpoints: { start?: SpatialEndpoint; end?: SpatialEndpoint } = {};
  let changed = false;
  for (const side of ["start", "end"] as const) {
    const endpoint = wire[side];
    const point = side === "start" ? points[0]! : points.at(-1)!;
    const pin = endpoint
      ? endpoint.componentId === before.id
        ? before.pins?.find((pin) => pin.id === endpoint.pinId)
        : undefined
      : (wire.layerId ?? "L0") === (before.layerId ?? "L0")
        ? before.pins?.find(
            (pin) => Math.abs(pin.x - point.x) < 0.01 && Math.abs(pin.y - point.y) < 0.01,
          )
        : undefined;
    const target = pin && after.pins?.find((candidate) => candidate.id === pin.id);
    if (!pin || !target || !pin.id) continue;
    points = terminalLead(
      moveTerminal(points, { x: target.x, y: target.y }, side === "end", anchors),
      pinNormal(after, target),
      side === "end",
    );
    points = points.filter(
      (point, index, route) =>
        index === 0 ||
        index === route.length - 1 ||
        anchors.has(`${point.x},${point.y}`) ||
        !(
          (route[index - 1]!.x === point.x && point.x === route[index + 1]!.x) ||
          (route[index - 1]!.y === point.y && point.y === route[index + 1]!.y)
        ),
    );
    endpoints[side] = endpoint ?? { componentId: before.id, pinId: pin.id };
    changed = true;
  }
  return changed ? { ...wire, points, ...endpoints } : wire;
}
