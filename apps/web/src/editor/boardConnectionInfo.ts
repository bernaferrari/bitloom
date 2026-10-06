import {
  deriveBoardGeometry,
  inspectBoard,
  type BoardConnectivity,
  type BoardDocument,
  type BoardIssue,
  type BoardPadGeometry,
} from "@signal-foundry/project-model";

export type BoardInspection = ReturnType<typeof inspectBoard>;
export type BoardConnectionInfo = Readonly<{
  netId: string;
  name: string;
  pads: readonly (BoardPadGeometry & { reference: string; label: string })[];
  islands: BoardConnectivity["islands"];
  connected: boolean;
  trackLengthMm: number;
  layers: readonly Readonly<{
    id: string;
    name: string;
    trackCount: number;
    trackLengthMm: number;
  }>[];
  vias: readonly Readonly<{
    id: string;
    copperLayerIds: readonly string[];
    copperLayerNames: readonly string[];
    drillDiameterMm: number;
    padDiameterMm: number;
    spanMm: number;
  }>[];
  issues: readonly BoardIssue[];
}>;

/** Inventory of physical copper, never a logical pin mapping or an ordered signal path.
 * Track lengths follow centerlines and exclude pad copper and vertical via barrels.
 * A supplied inspection must belong to this same board revision.
 */
export function boardConnectionInfo(
  board: BoardDocument,
  netId: string,
  inspection?: BoardInspection,
): BoardConnectionInfo | undefined {
  const net = board.nets.find((item) => item.id === netId);
  if (!net) return undefined;
  const geometry = deriveBoardGeometry(board);
  const report = inspection ?? inspectBoard(board);
  const connection = report.connectivity.find((item) => item.netId === netId);
  const layerNames = new Map(geometry.layers.map((layer) => [layer.id, layer.name]));
  const references = new Map(board.devices.map((device) => [device.id, device.reference]));
  const tracks = geometry.tracks.filter((track) => track.netId === netId);
  const layers = geometry.layers
    .filter((layer) => layer.kind === "copper")
    .map((layer) => {
      const members = tracks.filter((track) => track.copperLayerId === layer.id);
      const trackLengthMm = members.reduce((total, track) => {
        for (let index = 1; index < track.pointsMm.length; index++) {
          const from = track.pointsMm[index - 1]!;
          const to = track.pointsMm[index]!;
          total += Math.hypot(to.x - from.x, to.y - from.y);
        }
        return total;
      }, 0);
      return { id: layer.id, name: layer.name, trackCount: members.length, trackLengthMm };
    });
  return {
    netId: net.id,
    name: net.name,
    pads: geometry.pads
      .filter((pad) => pad.netId === netId)
      .map((pad) => {
        const reference = references.get(pad.deviceId) ?? pad.deviceId;
        return { ...pad, reference, label: `${reference}.${pad.packagePin}` };
      }),
    islands: connection?.islands ?? [],
    connected: connection?.connected ?? false,
    trackLengthMm: layers.reduce((total, layer) => total + layer.trackLengthMm, 0),
    layers,
    vias: geometry.vias
      .filter((via) => via.netId === netId)
      .map((via) => ({
        id: via.id,
        copperLayerIds: via.copperLayerIds,
        copperLayerNames: via.copperLayerIds.map((id) => layerNames.get(id) ?? id),
        drillDiameterMm: via.drillDiameterMm,
        padDiameterMm: via.padDiameterMm,
        spanMm: via.topZMm - via.bottomZMm,
      })),
    issues: report.issues.filter((issue) => issue.netIds.includes(netId)),
  };
}
