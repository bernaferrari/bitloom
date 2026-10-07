import type { BoardDocument, BoardGeometry, BoardPoint } from "@signal-foundry/project-model";

export type BoardProjection = Readonly<{
  x: number;
  y: number;
  depth: number;
  scale: number;
  visible?: boolean;
}>;
export type BoardDrawingPrimitive = Readonly<{
  id: string;
  kind: "board" | "track" | "via" | "pad" | "body" | "label";
  /** Substrate is painted before the depth-sorted inspection/outer-surface scene. */
  phase: "substrate" | "scene";
  depth: number;
  path?: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  dash?: string;
  fillRule?: "evenodd";
  netId?: string;
  padId?: string;
  trackId?: string;
  viaId?: string;
  deviceId?: string;
  title: string;
  label?: string;
  labelPoint?: Readonly<{ x: number; y: number }>;
}>;
export type BoardDrawingOptions = Readonly<{
  mode: "2d" | "2.5d" | "3d";
  activeLayerId: string;
  selectedNet: string;
  xray: boolean;
  invalidPreview: boolean;
}>;
type Project = (point: BoardPoint, zMm: number) => BoardProjection;
type WorldVertex = BoardPoint & { z: number };
const SIDES = 20;
const material = (name: string) => `var(--pcb-${name})`;

function disk(center: BoardPoint, radius: number): BoardPoint[] {
  return Array.from({ length: SIDES }, (_, index) => ({
    x: center.x + Math.cos((index * 2 * Math.PI) / SIDES) * radius,
    y: center.y + Math.sin((index * 2 * Math.PI) / SIDES) * radius,
  }));
}

function rectangle(
  center: BoardPoint,
  width: number,
  depth: number,
  degrees: number,
): BoardPoint[] {
  const angle = (degrees * Math.PI) / 180;
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) => ({
    x: center.x + ((x! * width) / 2) * Math.cos(angle) - ((y! * depth) / 2) * Math.sin(angle),
    y: center.y + ((x! * width) / 2) * Math.sin(angle) + ((y! * depth) / 2) * Math.cos(angle),
  }));
}

function capsule(a: BoardPoint, b: BoardPoint, width: number): BoardPoint[] {
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const arc = (center: BoardPoint, offset: number) =>
    Array.from({ length: SIDES / 2 + 1 }, (_, index) => ({
      x: center.x + (Math.cos(angle + offset + (index * Math.PI) / (SIDES / 2)) * width) / 2,
      y: center.y + (Math.sin(angle + offset + (index * Math.PI) / (SIDES / 2)) * width) / 2,
    }));
  return [...arc(b, -Math.PI / 2), ...arc(a, Math.PI / 2)];
}

const plane = (points: readonly BoardPoint[], z: number): WorldVertex[] =>
  points.map((point) => ({ ...point, z }));
const pathLoop = (points: readonly BoardProjection[], close = true) =>
  points.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ") +
  (close ? " Z" : "");

/** Physical mode shows the facing outer copper. Inspection/2D reveals all saved layers.
 * SVG painter ordering is an inspection representation, not a z-buffer assembly renderer.
 * Exploded offsets are supplied exclusively by project; saved physical geometry stays intact.
 */
export function buildBoardDrawing(
  geometry: BoardGeometry,
  board: BoardDocument,
  project: Project,
  options: BoardDrawingOptions,
): readonly BoardDrawingPrimitive[] {
  const shapes: BoardDrawingPrimitive[] = [];
  const inspect = options.xray || options.mode === "2d";
  const copper = geometry.layers.filter((layer) => layer.kind === "copper");
  const center = {
    x: geometry.outlineMm.reduce((sum, point) => sum + point.x, 0) / geometry.outlineMm.length,
    y: geometry.outlineMm.reduce((sum, point) => sum + point.y, 0) / geometry.outlineMm.length,
  };
  const topFacing = project(center, geometry.thicknessMm).depth <= project(center, 0).depth;
  const facingId = topFacing ? copper[0]?.id : copper.at(-1)?.id;
  const layerAllowed = (id: string) => inspect || id === facingId;
  const layerColor = (id: string) => {
    const layer = board.stackup.find((item) => item.id === id);
    return layer?.kind === "copper" && layer.color ? layer.color : material("via");
  };
  const dim = (netId: string | undefined, layerId?: string) =>
    options.selectedNet && netId !== options.selectedNet
      ? 0.25
      : layerId && layerId !== options.activeLayerId && inspect
        ? 0.55
        : 1;
  const append = (
    vertices: readonly WorldVertex[],
    style: Omit<BoardDrawingPrimitive, "depth" | "path">,
    holes: readonly (readonly WorldVertex[])[] = [],
  ) => {
    const points = vertices.map((point) => project(point, point.z));
    if (
      points.some(
        (point) => point.visible === false || !Number.isFinite(point.x + point.y + point.depth),
      )
    )
      return;
    const holePaths = holes.map((hole) => pathLoop(hole.map((point) => project(point, point.z))));
    shapes.push({
      ...style,
      path: [pathLoop(points), ...holePaths].join(" "),
      ...(holes.length ? { fillRule: "evenodd" as const } : {}),
      depth: points.reduce((sum, point) => sum + point.depth, 0) / points.length,
    });
  };
  const basic = (
    id: string,
    kind: BoardDrawingPrimitive["kind"],
    fill: string,
    stroke: string,
    title: string,
  ): Omit<BoardDrawingPrimitive, "depth" | "path"> => ({
    id,
    kind,
    phase: "scene",
    fill,
    stroke,
    strokeWidth: 0.6,
    opacity: 1,
    title,
  });
  const holesAt = (z: number): readonly WorldVertex[][] => [
    ...geometry.vias
      .filter((via) => z >= via.bottomZMm - 1e-7 && z <= via.topZMm + 1e-7)
      .map((via) => plane(disk(via.positionMm, via.drillDiameterMm / 2), z)),
    ...geometry.pads
      .filter(
        (pad) =>
          pad.drillDiameterMm !== undefined &&
          pad.copperLayerIds.length > 1 &&
          z >=
            Math.min(
              ...geometry.layers
                .filter((layer) => pad.copperLayerIds.includes(layer.id))
                .map((layer) => layer.bottomZMm),
            ) -
              1e-7 &&
          z <=
            Math.max(
              ...geometry.layers
                .filter((layer) => pad.copperLayerIds.includes(layer.id))
                .map((layer) => layer.topZMm),
            ) +
              1e-7,
      )
      .map((pad) => plane(disk(pad.positionMm, pad.drillDiameterMm! / 2), z)),
  ];
  for (const layer of geometry.layers.filter((item) => item.kind === "dielectric")) {
    const style = {
      ...basic(`substrate:${layer.id}`, "board", material("board"), material("edge"), layer.name),
      phase: "substrate" as const,
      opacity: options.mode === "2d" ? 0.9 : inspect ? 0.16 : 1,
    };
    for (const [face, z] of [
      ["bottom", layer.bottomZMm],
      ["top", layer.topZMm],
    ] as const)
      append(plane(geometry.outlineMm, z), { ...style, id: `${style.id}:${face}` }, holesAt(z));
    if (options.mode !== "2d")
      geometry.outlineMm.forEach((point, index) => {
        const next = geometry.outlineMm[(index + 1) % geometry.outlineMm.length]!;
        append(
          [
            { ...point, z: layer.bottomZMm },
            { ...next, z: layer.bottomZMm },
            { ...next, z: layer.topZMm },
            { ...point, z: layer.topZMm },
          ],
          { ...style, id: `${style.id}:side:${index}`, fill: material("side") },
        );
      });
  }
  for (const track of geometry.tracks) {
    if (!layerAllowed(track.copperLayerId)) continue;
    const preview = track.id.startsWith("route-preview");
    const fill =
      options.invalidPreview && preview ? "var(--destructive)" : layerColor(track.copperLayerId);
    const title = `${board.nets.find((net) => net.id === track.netId)?.name ?? track.netId} · ${track.widthMm} mm · ${board.stackup.find((layer) => layer.id === track.copperLayerId)?.name ?? track.copperLayerId}`;
    track.pointsMm.slice(1).forEach((point, index) => {
      const a = track.pointsMm[index]!;
      const style = {
        ...basic(`${track.id}:segment:${index}`, "track", fill, fill, title),
        trackId: track.id,
        netId: track.netId,
        opacity: dim(track.netId, track.copperLayerId),
        ...(preview || (options.mode === "2d" && track.copperLayerId !== options.activeLayerId)
          ? { dash: "6 4" }
          : {}),
      };
      append(plane(capsule(a, point, track.widthMm), track.zMm), style);
    });
  }
  const barrel = (
    id: string,
    position: BoardPoint,
    diameter: number,
    low: number,
    high: number,
    kind: "via" | "pad",
    style: Omit<BoardDrawingPrimitive, "depth" | "path">,
  ) => {
    // Buried barrel walls are revealed only by inspection, never painted through opaque substrate.
    if (!inspect || options.mode === "2d") return;
    const rim = disk(position, diameter / 2);
    rim.forEach((point, index) => {
      const next = rim[(index + 1) % rim.length]!;
      append(
        [
          { ...point, z: low },
          { ...next, z: low },
          { ...next, z: high },
          { ...point, z: high },
        ],
        { ...style, id: `${id}:barrel:${index}`, kind, fill: material("via"), strokeWidth: 0 },
      );
    });
  };
  for (const via of geometry.vias) {
    const ids = via.copperLayerIds.filter(layerAllowed);
    if (!ids.length) continue;
    const preview = via.id.startsWith("via-preview");
    const style = {
      ...basic(
        via.id,
        "via",
        options.invalidPreview && preview ? "var(--destructive)" : material("via"),
        material("pad-edge"),
        `${via.drillDiameterMm} mm drill · ${via.startCopperLayerId} ↔ ${via.endCopperLayerId}`,
      ),
      netId: via.netId,
      viaId: via.id,
      opacity: dim(via.netId),
      ...(preview ? { dash: "4 3" } : {}),
    };
    barrel(via.id, via.positionMm, via.drillDiameterMm, via.bottomZMm, via.topZMm, "via", style);
    for (const id of ids) {
      const z = geometry.layers.find((layer) => layer.id === id)!.centerZMm;
      append(
        plane(disk(via.positionMm, via.padDiameterMm / 2), z),
        { ...style, id: `${via.id}:ring:${id}` },
        [plane(disk(via.positionMm, via.drillDiameterMm / 2), z)],
      );
    }
  }
  for (const pad of geometry.pads) {
    const ids = pad.copperLayerIds.filter(layerAllowed);
    if (!ids.length) continue;
    const reference =
      board.devices.find((device) => device.id === pad.deviceId)?.reference ?? pad.deviceId;
    const style = {
      ...basic(
        pad.id,
        "pad",
        material("pad"),
        material("pad-edge"),
        `${reference}.${pad.packagePin} · ${board.nets.find((net) => net.id === pad.netId)?.name ?? "Unassigned"}`,
      ),
      padId: pad.id,
      ...(pad.netId ? { netId: pad.netId } : {}),
      opacity: dim(pad.netId),
    };
    const outline =
      pad.shape === "circle"
        ? disk(pad.positionMm, pad.sizeMm.x / 2)
        : rectangle(pad.positionMm, pad.sizeMm.x, pad.sizeMm.y, pad.rotationDeg);
    for (const id of ids) {
      const z = geometry.layers.find((layer) => layer.id === id)!.centerZMm;
      append(
        plane(outline, z),
        { ...style, id: `${pad.id}:ring:${id}` },
        pad.drillDiameterMm === undefined
          ? []
          : [plane(disk(pad.positionMm, pad.drillDiameterMm / 2), z)],
      );
    }
    if (pad.drillDiameterMm !== undefined && pad.copperLayerIds.length > 1) {
      const layers = geometry.layers.filter((layer) => pad.copperLayerIds.includes(layer.id));
      barrel(
        pad.id,
        pad.positionMm,
        pad.drillDiameterMm,
        Math.min(...layers.map((layer) => layer.bottomZMm)),
        Math.max(...layers.map((layer) => layer.topZMm)),
        "pad",
        style,
      );
    }
  }
  for (const body of geometry.bodies) {
    if (!inspect && (body.side === "top") !== topFacing) continue;
    const reference =
      board.devices.find((device) => device.id === body.deviceId)?.reference ?? body.deviceId;
    const title = `${reference} · ${body.kind === "placeholder" ? "Placeholder body: package dimensions unavailable" : "Measured package envelope"}`;
    const style = {
      ...basic(`body:${body.deviceId}`, "body", material("body"), material("body-top-edge"), title),
      deviceId: body.deviceId,
      opacity: inspect ? (options.mode === "2d" ? 0.2 : 0.55) : 1,
      ...(body.kind === "placeholder" ? { dash: "4 3" } : {}),
    };
    const footprint = rectangle(body.positionMm, body.widthMm, body.depthMm, body.rotationDeg);
    for (const [face, z] of [
      ["bottom", body.bottomZMm],
      ["top", body.topZMm],
    ] as const)
      append(plane(footprint, z), { ...style, id: `${style.id}:${face}` });
    if (options.mode !== "2d")
      footprint.forEach((point, index) => {
        const next = footprint[(index + 1) % footprint.length]!;
        append(
          [
            { ...point, z: body.bottomZMm },
            { ...next, z: body.bottomZMm },
            { ...next, z: body.topZMm },
            { ...point, z: body.topZMm },
          ],
          {
            ...style,
            id: `${style.id}:side:${index}`,
            fill: material("body-side"),
            stroke: material("body-edge"),
          },
        );
      });
    const z = body.side === "top" ? body.topZMm : body.bottomZMm;
    const label = project(body.positionMm, z);
    if (label.visible !== false)
      shapes.push({
        ...basic(`label:${body.deviceId}`, "label", material("body-top-edge"), "none", title),
        deviceId: body.deviceId,
        opacity: 1,
        depth: label.depth - 1e-6,
        label: reference,
        labelPoint: { x: label.x, y: label.y },
      });
  }
  return shapes.sort(
    (a, b) =>
      (a.phase === b.phase ? 0 : a.phase === "substrate" ? -1 : 1) ||
      b.depth - a.depth ||
      a.id.localeCompare(b.id),
  );
}

/** Physical-mm bounds including actual rotated envelopes and components beneath the board. */
export function deriveBoardDrawingBounds(geometry: BoardGeometry): Readonly<{
  min: Readonly<{ x: number; y: number; z: number }>;
  max: Readonly<{ x: number; y: number; z: number }>;
}> {
  const points = [
    ...plane(geometry.outlineMm, 0),
    ...plane(geometry.outlineMm, geometry.thicknessMm),
    ...geometry.bodies.flatMap((body) => {
      const corners = rectangle(body.positionMm, body.widthMm, body.depthMm, body.rotationDeg);
      return [...plane(corners, body.bottomZMm), ...plane(corners, body.topZMm)];
    }),
  ];
  return {
    min: {
      x: Math.min(...points.map((p) => p.x)),
      y: Math.min(...points.map((p) => p.y)),
      z: Math.min(...points.map((p) => p.z)),
    },
    max: {
      x: Math.max(...points.map((p) => p.x)),
      y: Math.max(...points.map((p) => p.y)),
      z: Math.max(...points.map((p) => p.z)),
    },
  };
}
