import type { BoardDocument, BoardFootprint, CopperLayer } from "./boardTypes";
import {
  byId,
  copperLayerMap,
  createKiCadIds,
  kicadAngle,
  kicadNumber as n,
  kicadString as q,
} from "./kicadBoardPrimitives";

/** KiCad's positive angle is counterclockwise; our board coordinates rotate clockwise. */
export function formatKiCadBoard(board: BoardDocument): string {
  const copper = board.stackup.filter((layer): layer is CopperLayer => layer.kind === "copper");
  const layers = copperLayerMap(copper);
  const id = createKiCadIds(board.id);
  const nets = byId(board.nets);
  const netCodes = new Map(nets.map((net, index) => [net.id, index + 1]));
  const pinNets = new Map(
    nets.flatMap((net) =>
      net.pins.map((pin) => [JSON.stringify([pin.deviceId, pin.packagePin]), net] as const),
    ),
  );
  const footprints = new Map(board.footprints.map((footprint) => [footprint.id, footprint]));
  const lines = [
    "(kicad_pcb",
    "  (version 20241229)",
    '  (generator "signal_foundry")',
    `  (general (thickness ${n(board.stackup.reduce((sum, layer) => sum + layer.thicknessMm, 0))}))`,
    '  (paper "A4")',
    `  (title_block (title ${q(board.name)}))`,
    "  (layers",
    ...copper.map(
      (layer) =>
        `    (${layers.get(layer.id)!.ordinal} ${q(layers.get(layer.id)!.name)} signal ${q(layer.name)})`,
    ),
    '    (25 "Edge.Cuts" user)',
    '    (33 "B.Fab" user)',
    '    (35 "F.Fab" user)',
    "  )",
    "  (setup",
    "    (stackup",
  ];
  let dielectricIndex = 0;
  for (const layer of board.stackup) {
    if (layer.kind === "copper")
      lines.push(
        `      (layer ${q(layers.get(layer.id)!.name)} (type "copper") (thickness ${n(layer.thicknessMm)}))`,
      );
    else
      lines.push(
        `      (layer ${q(`dielectric ${++dielectricIndex}`)} (type "dielectric") (thickness ${n(layer.thicknessMm)}) (material ${q(layer.material)}))`,
      );
  }
  lines.push(
    "    )",
    "    (pad_to_mask_clearance 0)",
    "  )",
    `  (property "SignalFoundry:SourceBoard" ${q(JSON.stringify(sourceSnapshot(board)))})`,
    '  (net 0 "")',
    ...nets.map((net) => `  (net ${netCodes.get(net.id)} ${q(net.name)})`),
  );
  for (const device of byId(board.devices)) {
    const footprint = footprints.get(device.footprintId)!;
    const rotation = kicadAngle(device.rotationDeg);
    const fabLayer = device.side === "top" ? "F.Fab" : "B.Fab";
    lines.push(
      // Embedded source geometry is unassigned to a library; never name an imaginary library.
      `  (footprint ${q(`Embedded_${id("footprint-definition", footprint.id).replace(/-/g, "")}`)}`,
      `    (layer ${q(device.side === "top" ? "F.Cu" : "B.Cu")})`,
      `    (uuid ${id("device", device.id)})`,
      `    (at ${n(device.positionMm.x)} ${n(device.positionMm.y)} ${rotation})`,
      `    (descr ${q(footprint.name)})`,
      field("Reference", device.reference, device.id, fabLayer, id),
      field("Value", footprint.name, device.id, fabLayer, id),
    );
    for (const pad of byId(footprint.pads)) {
      const net = pinNets.get(JSON.stringify([device.id, pad.packagePin]));
      const sourceLayerIds = pad.copperLayerIds.map((layerId) =>
        device.side === "bottom"
          ? copper[copper.length - 1 - copper.findIndex((layer) => layer.id === layerId)]!.id
          : layerId,
      );
      const padLayers =
        sourceLayerIds.length === copper.length
          ? '"*.Cu"'
          : sourceLayerIds.map((layerId) => q(layers.get(layerId)!.name)).join(" ");
      // A saved bottom footprint is already mirrored: KiCad does not auto-flip local pad coordinates.
      lines.push(
        `    (pad ${q(pad.packagePin)} ${pad.drillDiameterMm === undefined ? "smd" : "thru_hole"} ${pad.shape}`,
        `      (at ${n(device.side === "bottom" ? -pad.positionMm.x : pad.positionMm.x)} ${n(pad.positionMm.y)} ${rotation})`,
        `      (size ${n(pad.sizeMm.x)} ${n(pad.sizeMm.y)})`,
        ...(pad.drillDiameterMm === undefined ? [] : [`      (drill ${n(pad.drillDiameterMm)})`]),
        `      (layers ${padLayers})`,
        ...(net ? [`      (net ${netCodes.get(net.id)} ${q(net.name)})`] : []),
        `      (uuid ${id("pad", JSON.stringify([device.id, pad.id]))})`,
        "    )",
      );
    }
    lines.push("  )");
  }
  board.outlineMm.forEach((point, index) => {
    const end = board.outlineMm[(index + 1) % board.outlineMm.length]!;
    lines.push(
      `  (gr_line (start ${n(point.x)} ${n(point.y)}) (end ${n(end.x)} ${n(end.y)}) (stroke (width 0.05) (type solid)) (layer "Edge.Cuts") (uuid ${id("outline", String(index))}))`,
    );
  });
  for (const track of byId(board.tracks))
    track.pointsMm.slice(1).forEach((end, index) => {
      const start = track.pointsMm[index]!;
      lines.push(
        `  (segment (start ${n(start.x)} ${n(start.y)}) (end ${n(end.x)} ${n(end.y)}) (width ${n(track.widthMm)}) (layer ${q(layers.get(track.copperLayerId)!.name)})${track.locked ? " (locked yes)" : ""} (net ${netCodes.get(track.netId)}) (uuid ${id("track-segment", JSON.stringify([track.id, index]))}))`,
      );
    });
  for (const via of byId(board.vias)) {
    const span = [via.startCopperLayerId, via.endCopperLayerId].sort(
      (a, b) =>
        copper.findIndex((layer) => layer.id === a) - copper.findIndex((layer) => layer.id === b),
    );
    const through = span[0] === copper[0]!.id && span[1] === copper.at(-1)!.id;
    lines.push(
      `  (via${through ? "" : " blind"} (at ${n(via.positionMm.x)} ${n(via.positionMm.y)}) (size ${n(via.padDiameterMm)}) (drill ${n(via.drillDiameterMm)}) (layers ${q(layers.get(span[0]!)!.name)} ${q(layers.get(span[1]!)!.name)})${via.locked ? " (locked yes)" : ""} (net ${netCodes.get(via.netId)}) (uuid ${id("via", via.id)}))`,
    );
  }
  return [...lines, ")", ""].join("\n");
}

function field(
  name: string,
  value: string,
  deviceId: string,
  layer: string,
  id: ReturnType<typeof createKiCadIds>,
): string {
  return `    (property ${q(name)} ${q(value)} (at 0 0) (layer ${q(layer)}) (hide yes) (uuid ${id("field", JSON.stringify([deviceId, name]))}) (effects (font (size 1 1) (thickness 0.15))))`;
}

/** Metadata keeps original IDs, logical bindings and measured envelopes, without pretending to be a schematic or 3D model. */
function sourceSnapshot(board: BoardDocument): BoardDocument {
  const footprints: BoardFootprint[] = byId(board.footprints).map((footprint) => ({
    ...footprint,
    pads: byId(footprint.pads),
  }));
  return {
    ...board,
    footprints,
    devices: byId(board.devices),
    nets: byId(board.nets),
    tracks: byId(board.tracks),
    vias: byId(board.vias),
  };
}

export function formatKiCadRules(board: BoardDocument): string {
  return [
    "(version 1)",
    '(rule "Signal Foundry source rules"',
    `  (constraint clearance (min ${n(board.rules.clearanceMm)}mm))`,
    `  (constraint edge_clearance (min ${n(board.rules.edgeClearanceMm)}mm))`,
    `  (constraint track_width (min ${n(board.rules.minTrackWidthMm)}mm)))`,
    "",
  ].join("\n");
}

export function formatKiCadProject(board: BoardDocument): string {
  return `${JSON.stringify(
    {
      meta: { filename: "", version: 1 },
      board: {
        design_settings: {
          rules: {
            min_clearance: board.rules.clearanceMm,
            min_copper_edge_clearance: board.rules.edgeClearanceMm,
            min_track_width: board.rules.minTrackWidthMm,
          },
        },
      },
    },
    null,
    2,
  )}\n`;
}
