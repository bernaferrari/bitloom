import type { BoardConnectivity, BoardDocument, BoardIssue, BoardPinRef } from "./boardTypes";
import { deriveBoardGeometry } from "./boardGeometry";
import { copperDistance, copperShapes, edgeDistance, shareCopperLayer } from "./boardCopper";
import { BOARD_EPSILON_MM } from "./boardMath";

/** Limited planar checks: copper connectivity, shorts, clearances, width and outline edges.
 * Not fabrication DRC: no annular-ring, solder-mask, impedance, drill-process or assembly rules.
 */
export function inspectBoard(board: BoardDocument): Readonly<{
  connectivity: readonly BoardConnectivity[];
  issues: readonly BoardIssue[];
}> {
  const shapes = copperShapes(deriveBoardGeometry(board));
  const issues: BoardIssue[] = [];
  const parents = new Map(shapes.map((shape) => [shape.objectId, shape.objectId]));
  const root = (id: string): string => {
    let current = id;
    while (parents.get(current) !== current) current = parents.get(current)!;
    let child = id;
    while (child !== current) {
      const next = parents.get(child)!;
      parents.set(child, current);
      child = next;
    }
    return current;
  };
  const join = (a: string, b: string) => parents.set(root(b), root(a));
  const pinKey = (pin: BoardPinRef) => `${pin.deviceId}\u0000${pin.packagePin}`;
  const pinObjects = new Map<string, string>();
  for (const shape of shapes) {
    if (!shape.pin) continue;
    const key = pinKey(shape.pin);
    const existing = pinObjects.get(key);
    if (existing) join(existing, shape.objectId);
    else pinObjects.set(key, shape.objectId);
  }
  const pairIssues = new Map<string, BoardIssue>();
  for (let index = 0; index < shapes.length; index++) {
    const a = shapes[index]!;
    for (let other = index + 1; other < shapes.length; other++) {
      const b = shapes[other]!;
      if (a.objectId === b.objectId || !shareCopperLayer(a, b)) continue;
      const gap = copperDistance(a, b);
      const samePin = a.pin && b.pin && pinKey(a.pin) === pinKey(b.pin);
      if ((a.netId !== undefined && a.netId === b.netId) || samePin) {
        if (gap <= BOARD_EPSILON_MM) join(a.objectId, b.objectId);
        continue;
      }
      if (gap >= board.rules.clearanceMm - BOARD_EPSILON_MM && gap > BOARD_EPSILON_MM) continue;
      const short = gap <= BOARD_EPSILON_MM;
      const objectIds = [a.objectId, b.objectId].sort();
      const key = objectIds.join("\u0000");
      const current = pairIssues.get(key);
      if (current?.code === "short") continue;
      pairIssues.set(key, { code: short ? "short" : "clearance", severity: "error", objectIds,
        netIds: [...new Set([a.netId, b.netId].filter((id): id is string => id !== undefined))],
        message: short ? "Copper from different or unassigned nets touches on the same layer"
          : `Copper clearance is below ${board.rules.clearanceMm} mm` });
    }
  }
  issues.push(...pairIssues.values());
  const edgeObjects = new Set<string>();
  for (const shape of shapes) {
    if (edgeObjects.has(shape.objectId) || edgeDistance(shape, board.outlineMm) >= board.rules.edgeClearanceMm - BOARD_EPSILON_MM) continue;
    edgeObjects.add(shape.objectId);
    issues.push({ code: "edge-clearance", severity: "error", objectIds: [shape.objectId],
      netIds: shape.netId ? [shape.netId] : [], message: `Copper is outside the outline or within ${board.rules.edgeClearanceMm} mm of its edge` });
  }
  for (const track of board.tracks) {
    if (track.widthMm >= board.rules.minTrackWidthMm - BOARD_EPSILON_MM) continue;
    issues.push({ code: "track-width", severity: "error", objectIds: [track.id], netIds: [track.netId],
      message: `Track width is below ${board.rules.minTrackWidthMm} mm` });
  }
  const connectivity = board.nets.map((net): BoardConnectivity => {
    const islands = new Map<string, { objectIds: Set<string>; pins: Map<string, BoardPinRef> }>();
    for (const shape of shapes) {
      if (shape.netId !== net.id) continue;
      const key = root(shape.objectId);
      const island = islands.get(key) ?? { objectIds: new Set<string>(), pins: new Map<string, BoardPinRef>() };
      island.objectIds.add(shape.objectId);
      if (shape.pin) island.pins.set(pinKey(shape.pin), shape.pin);
      islands.set(key, island);
    }
    const results = [...islands.values()].map((island) => ({
      objectIds: [...island.objectIds].sort(), pins: [...island.pins.values()],
    }));
    const connected = results.length <= 1;
    if (!connected) issues.push({ code: "unrouted", severity: "warning", netIds: [net.id],
      objectIds: results.flatMap((island) => island.objectIds),
      message: `${net.name} has ${results.length} disconnected copper islands` });
    return { netId: net.id, islands: results, connected };
  });
  return { connectivity, issues };
}
