import type { BoardDocument } from "./boardTypes";
import type { KiCadBoardExportDiagnostic } from "./kicadBoardTypes";
import { KICAD_MAX_MM } from "./kicadBoardPrimitives";

/** Reject source intent KiCad cannot represent, rather than silently extending holes or copper. */
export function kicadBoardProblems(board: BoardDocument): KiCadBoardExportDiagnostic[] {
  const diagnostics: KiCadBoardExportDiagnostic[] = [];
  const error = (code: KiCadBoardExportDiagnostic["code"], path: string, message: string) =>
    diagnostics.push({ code, severity: "error", path, message });
  const keys = (value: object, path: string, allowed: readonly string[]) => {
    for (const key of Object.keys(value))
      if (!allowed.includes(key))
        error(
          "invalid-board",
          path ? `${path}.${key}` : key,
          "This source field cannot be transferred faithfully to KiCad. No unsupported physical or electrical intent was discarded.",
        );
  };
  const pointKeys = (value: object, path: string) => keys(value, path, ["x", "y"]);
  keys(board, "", [
    "id",
    "name",
    "units",
    "outlineMm",
    "stackup",
    "footprints",
    "devices",
    "nets",
    "tracks",
    "vias",
    "rules",
  ]);
  board.outlineMm.forEach((point, index) => pointKeys(point, `outlineMm[${index}]`));
  board.stackup.forEach((layer, index) =>
    keys(
      layer,
      `stackup[${index}]`,
      layer.kind === "copper"
        ? ["id", "name", "kind", "thicknessMm", "color"]
        : ["id", "name", "kind", "thicknessMm", "material"],
    ),
  );
  board.footprints.forEach((footprint, index) => {
    const path = `footprints[${index}]`;
    keys(footprint, path, ["id", "name", "pads"]);
    footprint.pads.forEach((pad, padIndex) => {
      const padPath = `${path}.pads[${padIndex}]`;
      keys(pad, padPath, [
        "id",
        "packagePin",
        "positionMm",
        "sizeMm",
        "shape",
        "copperLayerIds",
        "drillDiameterMm",
      ]);
      pointKeys(pad.positionMm, `${padPath}.positionMm`);
      pointKeys(pad.sizeMm, `${padPath}.sizeMm`);
    });
  });
  board.devices.forEach((device, index) => {
    const path = `devices[${index}]`;
    keys(device, path, [
      "id",
      "reference",
      "footprintId",
      "positionMm",
      "rotationDeg",
      "side",
      "pinBindings",
      "body",
    ]);
    pointKeys(device.positionMm, `${path}.positionMm`);
    if (device.body) keys(device.body, `${path}.body`, ["widthMm", "depthMm", "heightMm"]);
    device.pinBindings.forEach((binding, bindingIndex) =>
      keys(binding, `${path}.pinBindings[${bindingIndex}]`, [
        "circuitId",
        "componentId",
        "portId",
        "packagePin",
        "unitId",
        "bit",
      ]),
    );
    if (Math.abs(device.rotationDeg) > 360000)
      error(
        "unsupported-range",
        `${path}.rotationDeg`,
        "Normalize this device rotation within 1000 full turns before exporting; extreme angles cannot retain the source projection reliably.",
      );
    else if (Math.abs(device.rotationDeg - Math.round(device.rotationDeg * 1e9) / 1e9) > 1e-11)
      error(
        "unsupported-precision",
        `${path}.rotationDeg`,
        "This rotation needs finer than this exchange's 0.000000001 degree precision. Round it explicitly before exporting.",
      );
  });
  board.nets.forEach((net, index) => {
    keys(net, `nets[${index}]`, ["id", "name", "pins"]);
    net.pins.forEach((pin, pinIndex) =>
      keys(pin, `nets[${index}].pins[${pinIndex}]`, ["deviceId", "packagePin"]),
    );
  });
  board.tracks.forEach((track, index) => {
    const path = `tracks[${index}]`;
    keys(track, path, ["id", "netId", "copperLayerId", "pointsMm", "widthMm", "locked"]);
    track.pointsMm.forEach((point, pointIndex) =>
      pointKeys(point, `${path}.pointsMm[${pointIndex}]`),
    );
  });
  board.vias.forEach((via, index) => {
    keys(via, `vias[${index}]`, [
      "id",
      "netId",
      "positionMm",
      "startCopperLayerId",
      "endCopperLayerId",
      "drillDiameterMm",
      "padDiameterMm",
      "locked",
    ]);
    pointKeys(via.positionMm, `vias[${index}].positionMm`);
  });
  keys(board.rules, "rules", ["clearanceMm", "edgeClearanceMm", "minTrackWidthMm"]);
  // Stop before traversing unknown data: it could be cyclic or contain unserializable values.
  if (diagnostics.length) return diagnostics;
  const copperIds = board.stackup
    .filter((layer) => layer.kind === "copper")
    .map((layer) => layer.id);
  if (copperIds.length < 2 || copperIds.length > 32 || copperIds.length % 2 !== 0)
    error(
      "unsupported-layer-count",
      "stackup",
      "KiCad requires an even number of copper layers from 2 to 32. No layers were added or removed.",
    );
  board.footprints.forEach((footprint, footprintIndex) =>
    footprint.pads.forEach((pad, padIndex) => {
      const path = `footprints[${footprintIndex}].pads[${padIndex}]`;
      if (
        pad.drillDiameterMm !== undefined &&
        (pad.copperLayerIds.length !== copperIds.length ||
          copperIds.some((id) => !pad.copperLayerIds.includes(id)))
      )
        error(
          "unsupported-pad-span",
          `${path}.copperLayerIds`,
          "Plated footprint holes must span every copper layer for this export. Partial-depth pad drills cannot be transferred faithfully.",
        );
      if (
        pad.drillDiameterMm === undefined &&
        (pad.copperLayerIds.length !== 1 ||
          ![copperIds[0], copperIds.at(-1)].includes(pad.copperLayerIds[0]))
      )
        error(
          "unsupported-smd-layer",
          `${path}.copperLayerIds`,
          "Surface-mount pads must belong to one outer copper layer. Inner-layer surface pads cannot be transferred faithfully.",
        );
    }),
  );
  const seenNames = new Set<string>();
  board.nets.forEach((net, index) => {
    if (seenNames.has(net.name))
      error(
        "duplicate-net-name",
        `nets[${index}].name`,
        "Distinct source nets need distinct KiCad net names. Rename this net before exporting; no nets were merged.",
      );
    seenNames.add(net.name);
  });
  const visit = (value: unknown, path: string) => {
    if (typeof value === "string") {
      if (
        [...value].some((character) => {
          const code = character.codePointAt(0)!;
          return (
            (code < 32 && ![9, 10, 13].includes(code)) ||
            code === 127 ||
            (code >= 0xd800 && code <= 0xdfff)
          );
        })
      )
        error(
          "unsupported-string",
          path,
          "Text contains control characters or malformed Unicode that cannot be transferred safely to KiCad.",
        );
    } else if (
      typeof value === "number" &&
      !path.endsWith(".rotationDeg") &&
      !path.endsWith(".bit")
    ) {
      // Body metadata is not manufacturing geometry; still require a representable source envelope.
      if (Math.abs(value) > KICAD_MAX_MM)
        error(
          "unsupported-range",
          path,
          "This measurement exceeds KiCad's signed 32-bit coordinate range (2147.483647 mm). No geometry was moved or scaled.",
        );
      else if (Math.abs(value - Math.round(value * 1e6) / 1e6) > 1e-10)
        error(
          "unsupported-precision",
          path,
          "This measurement needs finer than KiCad's 0.000001 mm precision. Round it explicitly before exporting.",
        );
    } else if (Array.isArray(value))
      value.forEach((item, index) => visit(item, `${path}[${index}]`));
    else if (typeof value === "object" && value !== null)
      Object.entries(value).forEach(([key, item]) => visit(item, path ? `${path}.${key}` : key));
  };
  visit(board, "");
  // KiCad's project constraint fields clamp above 25 mm. Reject instead of changing saved rules.
  for (const [key, value] of Object.entries(board.rules)) {
    if (value > 25)
      error(
        "unsupported-range",
        `rules.${key}`,
        "KiCad's global rule fields accept at most 25 mm. Reduce this rule explicitly before exporting.",
      );
  }
  return diagnostics;
}
