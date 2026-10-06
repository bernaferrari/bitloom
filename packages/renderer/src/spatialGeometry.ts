import type { RenderComponent, RenderJunction, RenderPin } from "./types";
import { WireCrossingCache, type WireCrossings } from "./wireCrossings";
import type {
  SpatialBounds,
  SpatialCamera,
  SpatialLayer,
  SpatialPoint,
  SpatialScene,
  SpatialViewport,
  SpatialWire,
} from "./spatialTypes";
import { createSpatialCamera, fitSpatialCameraToBounds } from "./spatialCamera";

export const SPATIAL_PART_HEIGHT = 14;
export type SpatialPart = Readonly<{
  component: RenderComponent;
  bounds: SpatialBounds;
  pins: readonly (RenderPin & SpatialPoint)[];
}>;
export type SpatialRoute = Readonly<{ wire: SpatialWire; points: readonly SpatialPoint[] }>;
export type SpatialFloor = Readonly<{ layer: SpatialLayer; bounds: SpatialBounds }>;
export type SpatialGeometry = Readonly<{
  parts: readonly SpatialPart[];
  routes: readonly SpatialRoute[];
  floors: readonly SpatialFloor[];
  junctions: readonly (RenderJunction & SpatialPoint)[];
  crossings: WireCrossings;
  bounds: SpatialBounds | null;
}>;

export function boundsOfSpatialPoints(points: readonly SpatialPoint[]): SpatialBounds | null {
  const valid = points.filter(
    (point) => Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.z),
  );
  if (!valid.length) return null;
  const min = { x: Infinity, y: Infinity, z: Infinity };
  const max = { x: -Infinity, y: -Infinity, z: -Infinity };
  for (const point of valid)
    for (const axis of ["x", "y", "z"] as const) {
      min[axis] = Math.min(min[axis], point[axis]);
      max[axis] = Math.max(max[axis], point[axis]);
    }
  return { min, max };
}

function junctionRouteHeight(route: SpatialRoute, junction: SpatialPoint): number | undefined {
  for (let i = 1; i < route.points.length; i++) {
    const a = route.points[i - 1]!,
      b = route.points[i]!;
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    if (!lengthSquared || a.z !== b.z) continue;
    const along = ((junction.x - a.x) * dx + (junction.y - a.y) * dy) / lengthSquared;
    if (along < 0 || along > 1) continue;
    if (Math.hypot(a.x + along * dx - junction.x, a.y + along * dy - junction.y) < 1e-7) return a.z;
  }
  return undefined;
}

/** Resolve semantic endpoints once on scene updates, never during camera motion. */
export function buildSpatialGeometry(
  scene: SpatialScene,
  crossingCache = new WireCrossingCache(),
): SpatialGeometry {
  const layers = scene.layers.length ? scene.layers : [{ id: "L0", name: "Logic", z: 0 }];
  const layerMap = new Map(
    layers.map((layer, index) => [layer.id, { ...layer, z: layer.z ?? index * 100 }]),
  );
  const layerFor = (id?: string) => layerMap.get(id ?? "L0") ?? layerMap.values().next().value!;
  const allParts: SpatialPart[] = [];
  for (const component of scene.components) {
    if (component.typeId === "C-CONTRACT") continue;
    if (!Number.isFinite(component.x) || !Number.isFinite(component.y)) continue;
    const layer = layerFor(component.layerId);
    const z = layer.z;
    allParts.push({
      component,
      bounds: {
        min: { x: component.x, y: component.y, z },
        max: {
          x: component.x + component.width,
          y: component.y + component.height,
          z: z + SPATIAL_PART_HEIGHT,
        },
      },
      pins: (component.pins ?? []).map((pin) => ({ ...pin, z: z + SPATIAL_PART_HEIGHT })),
    });
  }
  const parts = allParts.filter(
    (part) => layerFor(part.component.layerId).visible !== false && !part.component.ghost,
  );
  const partById = new Map(allParts.map((part) => [part.component.id, part]));
  const routes: SpatialRoute[] = [];
  for (const wire of scene.wires) {
    if (layerFor(wire.layerId).visible === false || wire.points.length < 2) continue;
    const z = layerFor(wire.layerId).z + SPATIAL_PART_HEIGHT;
    const route = wire.points
      .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
      .map((point) => ({ ...point, z }));
    if (route.length < 2) continue;
    const pin = (endpoint: SpatialWire["start"]) =>
      endpoint &&
      partById.get(endpoint.componentId)?.pins.find((candidate) => candidate.id === endpoint.pinId);
    const first = pin(wire.start),
      last = pin(wire.end);
    if (first) route[0] = { x: first.x, y: first.y, z };
    if (last) route[route.length - 1] = { x: last.x, y: last.y, z };
    if (first && first.z !== z) route.unshift({ x: first.x, y: first.y, z: first.z });
    if (last && last.z !== z) route.push({ x: last.x, y: last.y, z: last.z });
    routes.push({ wire, points: route });
  }
  const junctions = (scene.junctions ?? [])
    .filter(
      (junction) =>
        !junction.layerHidden &&
        layerFor(junction.layerId).visible !== false &&
        Number.isFinite(junction.x) &&
        Number.isFinite(junction.y),
    )
    .map((junction) => ({ ...junction, z: layerFor(junction.layerId).z + SPATIAL_PART_HEIGHT }));
  const mainRoutes = routes.slice();
  for (const junction of junctions) {
    for (const route of mainRoutes) {
      if (
        !junction.wireIds?.includes(route.wire.id) &&
        !route.wire.junctionIds?.includes(junction.id)
      )
        continue;
      const z = junctionRouteHeight(route, junction);
      if (z === undefined || z === junction.z) continue;
      const existingLead = route.points.some((point, index) => {
        const next = route.points[index + 1];
        return (
          next &&
          point.x === junction.x &&
          point.y === junction.y &&
          next.x === junction.x &&
          next.y === junction.y &&
          Math.min(point.z, next.z) <= Math.min(z, junction.z) &&
          Math.max(point.z, next.z) >= Math.max(z, junction.z)
        );
      });
      if (existingLead) continue;
      // Organizational floors share this saved electrical node. A lead is a drawing of
      // that declared attachment, not a manufactured via or a new connection.
      routes.push({
        wire: route.wire,
        points: [
          { x: junction.x, y: junction.y, z },
          { x: junction.x, y: junction.y, z: junction.z },
        ],
      });
    }
  }
  const crossings = crossingCache.update(
    routes.map((route) => ({ ...route.wire, points: route.points.slice() })),
    junctions,
  );
  const points = [
    ...parts.flatMap((part) => [part.bounds.min, part.bounds.max]),
    ...routes.flatMap((route) => route.points),
    ...junctions,
  ];
  const raw = boundsOfSpatialPoints(points);
  const xy = raw ?? { min: { x: -120, y: -90, z: 0 }, max: { x: 120, y: 90, z: 0 } };
  const used = new Set([
    ...parts.map((part) => part.component.layerId ?? "L0"),
    ...routes.map((route) => route.wire.layerId ?? "L0"),
    ...junctions.map((junction) => junction.layerId ?? "L0"),
  ]);
  used.add(scene.activeLayerId ?? "L0");
  const floors = [...layerMap.values()]
    .filter((layer) => layer.visible !== false && (scene.showEmptyLayers || used.has(layer.id)))
    .map((layer) => ({
      layer,
      bounds: {
        min: { x: xy.min.x - 48, y: xy.min.y - 48, z: layer.z - 3 },
        max: { x: xy.max.x + 48, y: xy.max.y + 48, z: layer.z - 3 },
      },
    }));
  return {
    parts,
    routes,
    floors,
    junctions,
    crossings,
    bounds: boundsOfSpatialPoints([
      ...points,
      ...floors.flatMap((floor) => [floor.bounds.min, floor.bounds.max]),
    ]),
  };
}

export function fitSpatialCamera(
  scene: SpatialScene,
  viewport: SpatialViewport,
  camera: SpatialCamera = createSpatialCamera(),
  padding = 56,
): SpatialCamera {
  return fitSpatialCameraToBounds(buildSpatialGeometry(scene).bounds, viewport, camera, padding);
}
