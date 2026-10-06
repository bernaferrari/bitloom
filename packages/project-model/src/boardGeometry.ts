import type { BoardDocument, BoardGeometry, BoardLayerGeometry, BoardPoint } from "./boardTypes";
import { rotate } from "./boardMath";

/** Pure projection source. Exploded-view offsets belong to the renderer, never to this geometry. */
export function deriveBoardGeometry(board: BoardDocument): BoardGeometry {
  const thicknessMm = board.stackup.reduce((sum, layer) => sum + layer.thicknessMm, 0);
  let topZMm = thicknessMm;
  const layers: BoardLayerGeometry[] = board.stackup.map((layer) => {
    const bottomZMm = topZMm - layer.thicknessMm;
    const result = { id: layer.id, name: layer.name, kind: layer.kind, bottomZMm,
      topZMm, centerZMm: (topZMm + bottomZMm) / 2 };
    topZMm = bottomZMm;
    return result;
  });
  const layerById = new Map(layers.map((layer) => [layer.id, layer]));
  const copperIds = layers.filter((layer) => layer.kind === "copper").map((layer) => layer.id);
  const pinNets = new Map(board.nets.flatMap((net) => net.pins.map((pin) =>
    [`${pin.deviceId}\u0000${pin.packagePin}`, net.id] as const)));
  const pads = board.devices.flatMap((device) => {
    const footprint = board.footprints.find((item) => item.id === device.footprintId)!;
    return footprint.pads.map((pad) => {
      const local: BoardPoint = { x: device.side === "bottom" ? -pad.positionMm.x : pad.positionMm.x,
        y: pad.positionMm.y };
      const position = rotate(local, device.rotationDeg);
      const netId = pinNets.get(`${device.id}\u0000${pad.packagePin}`);
      return {
        id: `${device.id}:${pad.id}`, deviceId: device.id, packagePin: pad.packagePin,
        ...(netId ? { netId } : {}),
        positionMm: { x: device.positionMm.x + position.x, y: device.positionMm.y + position.y },
        sizeMm: pad.sizeMm, shape: pad.shape, rotationDeg: device.rotationDeg,
        copperLayerIds: pad.copperLayerIds.map((id) => device.side === "bottom"
          ? copperIds[copperIds.length - 1 - copperIds.indexOf(id)]! : id),
        ...(pad.drillDiameterMm === undefined ? {} : { drillDiameterMm: pad.drillDiameterMm }),
      };
    });
  });
  return {
    thicknessMm, outlineMm: board.outlineMm, layers, pads,
    tracks: board.tracks.map((track) => ({ ...track, zMm: layerById.get(track.copperLayerId)!.centerZMm })),
    vias: board.vias.map((via) => {
      const start = copperIds.indexOf(via.startCopperLayerId);
      const end = copperIds.indexOf(via.endCopperLayerId);
      const span = copperIds.slice(Math.min(start, end), Math.max(start, end) + 1);
      return { ...via, copperLayerIds: span,
        bottomZMm: Math.min(...span.map((id) => layerById.get(id)!.bottomZMm)),
        topZMm: Math.max(...span.map((id) => layerById.get(id)!.topZMm)) };
    }),
    bodies: board.devices.map((device) => {
      const footprint = board.footprints.find((item) => item.id === device.footprintId)!;
      const body = device.body ?? {
        widthMm: Math.max(1, ...footprint.pads.map((pad) => Math.abs(pad.positionMm.x) * 2 + pad.sizeMm.x)),
        depthMm: Math.max(1, ...footprint.pads.map((pad) => Math.abs(pad.positionMm.y) * 2 + pad.sizeMm.y)),
        heightMm: 1,
      };
      return { deviceId: device.id, positionMm: device.positionMm, rotationDeg: device.rotationDeg,
        side: device.side, kind: device.body ? "package-envelope" as const : "placeholder" as const,
        ...body, bottomZMm: device.side === "top" ? thicknessMm : -body.heightMm,
        topZMm: device.side === "top" ? thicknessMm + body.heightMm : 0 };
    }),
  };
}
