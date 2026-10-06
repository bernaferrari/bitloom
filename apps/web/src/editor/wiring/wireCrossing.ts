import type { JunctionId, WireId } from "@signal-foundry/core";
import type { EditorCommand } from "../document/commands";
import { buildConnectivityNets, type ConnectivityWire } from "./connectivity";
import { closestRoutePoint, routePoints, type RoutePoint } from "./routedPath";
import { crossingPoints, isRouteTerminal, sameCrossingPoint } from "./wireCrossingGeometry";

export type CrossingWire = ConnectivityWire &
  Readonly<{
    points: readonly number[];
    layerId?: string;
    bitWidth?: number;
    busTap?: unknown;
  }>;
export type CrossingJunction = Readonly<{
  id: string;
  x: number;
  y: number;
  wireIds: readonly string[];
}>;
export type WireCrossingBlockedReason =
  | "selection"
  | "missing"
  | "permission"
  | "locked"
  | "hidden"
  | "floors"
  | "width"
  | "bus-tap"
  | "no-crossing"
  | "ambiguous"
  | "terminal"
  | "branches"
  | "connected-elsewhere";
export type WireCrossingAnalysis =
  | Readonly<{ kind: "blocked"; reason: WireCrossingBlockedReason }>
  | Readonly<{
      kind: "join" | "separate";
      point: RoutePoint;
      wireIds: readonly [string, string];
      junctionId?: string;
    }>;
export type WireCrossingInput = Readonly<{
  wires: readonly CrossingWire[];
  junctions: readonly CrossingJunction[];
  layers?: readonly Readonly<{ id: string; locked?: boolean; visible?: boolean }>[];
  components?: readonly Readonly<{ id: string; locked?: boolean }>[];
  selectedWireIds: readonly string[];
  selectedComponentIds?: readonly string[];
  canMutate: boolean;
}>;

const blocked = (reason: WireCrossingBlockedReason): WireCrossingAnalysis => ({
  kind: "blocked",
  reason,
});
const floor = (wire: CrossingWire) => wire.layerId ?? "L0";

/** Selection describes intent; geometry finds a point, saved references decide connectivity. */
export function analyzeWireCrossing(input: WireCrossingInput): WireCrossingAnalysis {
  const selected = [...new Set(input.selectedWireIds)];
  if (selected.length !== 2 || input.selectedComponentIds?.length) return blocked("selection");
  const [left, right] = selected.map((id) => input.wires.find((wire) => wire.id === id));
  if (!left || !right) return blocked("missing");
  if (!input.canMutate) return blocked("permission");
  if (floor(left) !== floor(right)) return blocked("floors");
  const layer = input.layers?.find((candidate) => candidate.id === floor(left));
  const endpoints = [left.start, left.end, right.start, right.end].filter((endpoint) => !!endpoint);
  if (
    layer?.locked ||
    endpoints.some((endpoint) =>
      input.components?.some((part) => part.id === endpoint.componentId && part.locked),
    )
  )
    return blocked("locked");
  if (layer?.visible === false) return blocked("hidden");
  if (left.busTap || right.busTap) return blocked("bus-tap");
  const width = (wire: CrossingWire) => wire.bitWidth ?? 1;
  if (!Number.isSafeInteger(width(left)) || width(left) < 1 || width(left) !== width(right))
    return blocked("width");
  const crossing = crossingPoints(left.points, right.points);
  if (crossing.overlap || crossing.points.length > 1) return blocked("ambiguous");
  const point = crossing.points[0];
  if (!point) return blocked("no-crossing");
  if (isRouteTerminal(left.points, point) || isRouteTerminal(right.points, point))
    return blocked("terminal");
  const localJunctions = input.junctions.filter((junction) => sameCrossingPoint(junction, point));
  if (localJunctions.length > 1) return blocked("ambiguous");
  const junction = localJunctions[0];
  const members = new Set(
    junction
      ? [
          ...junction.wireIds,
          ...input.wires
            .filter((wire) => wire.junctionIds?.includes(junction.id))
            .map((wire) => wire.id),
        ]
      : [],
  );
  if ([...members].some((id) => !selected.includes(id))) return blocked("branches");
  // A dot on two selected wires must never appear to connect a third route.
  if (
    input.wires.some(
      (wire) =>
        !selected.includes(wire.id) &&
        floor(wire) === floor(left) &&
        (closestRoutePoint(routePoints(wire.points), point)?.distance ?? Infinity) < 0.000001,
    )
  )
    return blocked("branches");
  const joinedHere = !!junction && selected.every((id) => members.has(id));
  const elsewhere = buildConnectivityNets(
    input.wires,
    input.junctions.filter((entry) => entry.id !== junction?.id),
  ).some((net) => selected.every((id) => net.wireIds.includes(id)));
  if (elsewhere) return blocked("connected-elsewhere");
  return {
    kind: joinedHere ? "separate" : "join",
    point,
    wireIds: [left.id, right.id],
    ...(junction ? { junctionId: junction.id } : {}),
  };
}

/** Recompute analysis immediately before dispatch; a preview is never mutation authority. */
export function wireCrossingCommand(analysis: WireCrossingAnalysis): EditorCommand | null {
  if (analysis.kind === "blocked") return null;
  if (analysis.kind === "separate")
    return analysis.junctionId
      ? { type: "junction.delete", id: analysis.junctionId as JunctionId }
      : null;
  return {
    type: "junction.add",
    position: analysis.point,
    wireIds: analysis.wireIds.map((id) => id as WireId),
    ...(analysis.junctionId ? { id: analysis.junctionId as JunctionId } : {}),
  };
}
