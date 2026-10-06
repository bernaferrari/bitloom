import type { BoardDocument } from "./boardTypes";

/** Preserve geometric/stackup order; sort only identity-based collections. */
export function canonicalizeBoard(board: BoardDocument): BoardDocument {
  const byId = <T extends { id: string }>(items: readonly T[]) => [...items].sort((a, b) => a.id.localeCompare(b.id));
  return {
    ...board,
    footprints: byId(board.footprints).map((footprint) => ({ ...footprint, pads: byId(footprint.pads) })),
    devices: byId(board.devices).map((device) => ({ ...device, pinBindings: [...device.pinBindings].sort((a, b) =>
      a.packagePin.localeCompare(b.packagePin) || a.componentId.localeCompare(b.componentId)) })),
    nets: byId(board.nets).map((net) => ({ ...net, pins: [...net.pins].sort((a, b) =>
      a.deviceId.localeCompare(b.deviceId) || a.packagePin.localeCompare(b.packagePin)) })),
    tracks: byId(board.tracks), vias: byId(board.vias),
  };
}
