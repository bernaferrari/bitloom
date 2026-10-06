import { err, ok, type Result } from "@signal-foundry/core";
import type { BoardDocument } from "./boardTypes";
import type { ValidationIssue } from "./types";
import { boardStructureIssues } from "./boardStructure";
import { BOARD_EPSILON_MM, distance, simplePolygon } from "./boardMath";

/** Import validation. Unrouted nets/clearance violations are editable states, reported by inspectBoard. */
export function validateBoard(input: unknown): Result<BoardDocument, ValidationIssue[]> {
  const issues = boardStructureIssues(input);
  if (issues.length) return err(issues);
  const board = input as BoardDocument;
  const issue = (path: string, message: string) => issues.push({ path, message });
  const unique = (values: readonly { id: string }[], path: string) => {
    const seen = new Set<string>();
    values.forEach((item, index) => {
      if (seen.has(item.id)) issue(`${path}[${index}].id`, "Duplicate id");
      seen.add(item.id);
    });
  };
  for (const key of ["stackup", "footprints", "devices", "nets", "tracks", "vias"] as const) unique(board[key], key);
  // Copper-object IDs are globally distinct so selection and diagnostics are unambiguous.
  unique([...board.tracks, ...board.vias], "copperObjects");
  unique([
    ...board.tracks, ...board.vias,
    ...board.devices.flatMap((device) => board.footprints.find((footprint) => footprint.id === device.footprintId)?.pads
      .map((pad) => ({ id: `${device.id}:${pad.id}` })) ?? []),
  ], "geometryObjects");
  if (!simplePolygon(board.outlineMm)) issue("outlineMm", "Outline must be a simple non-zero-area polygon");
  if (!Number.isFinite(board.stackup.reduce((sum, layer) => sum + layer.thicknessMm, 0)))
    issue("stackup", "Total board thickness must be finite");
  if (!board.stackup.length || board.stackup[0]?.kind !== "copper" || board.stackup.at(-1)?.kind !== "copper")
    issue("stackup", "Stackup begins and ends with copper");
  for (let index = 1; index < board.stackup.length; index++) {
    if (board.stackup[index]!.kind === board.stackup[index - 1]!.kind)
      issue(`stackup[${index}]`, "Copper layers must be separated by dielectric");
  }
  const copperIds = board.stackup.filter((layer) => layer.kind === "copper").map((layer) => layer.id);
  const copper = new Set(copperIds);
  const footprints = new Map(board.footprints.map((footprint) => [footprint.id, footprint]));
  const devices = new Map(board.devices.map((device) => [device.id, device]));
  const nets = new Set(board.nets.map((net) => net.id));
  board.footprints.forEach((footprint, index) => {
    const path = `footprints[${index}]`;
    unique(footprint.pads, `${path}.pads`);
    if (!footprint.pads.length) issue(`${path}.pads`, "Footprint requires at least one pad");
    footprint.pads.forEach((pad, padIndex) => {
      const padPath = `${path}.pads[${padIndex}]`;
      if (new Set(pad.copperLayerIds).size !== pad.copperLayerIds.length || pad.copperLayerIds.some((id) => !copper.has(id)))
        issue(`${padPath}.copperLayerIds`, "Unique known copper layers required");
      if (pad.shape === "circle" && Math.abs(pad.sizeMm.x - pad.sizeMm.y) > BOARD_EPSILON_MM)
        issue(`${padPath}.sizeMm`, "Circular pads have equal x/y diameter");
      if (pad.copperLayerIds.length > 1 && pad.drillDiameterMm === undefined)
        issue(`${padPath}.drillDiameterMm`, "Multilayer pads require a plated drill");
      if (pad.drillDiameterMm !== undefined && pad.drillDiameterMm >= Math.min(pad.sizeMm.x, pad.sizeMm.y))
        issue(`${padPath}.drillDiameterMm`, "Drill must be smaller than copper pad");
      const indices = pad.copperLayerIds.map((id) => copperIds.indexOf(id)).sort((a, b) => a - b);
      if (indices.length > 1 && indices.at(-1)! - indices[0]! + 1 !== indices.length)
        issue(`${padPath}.copperLayerIds`, "Plated pads must include every copper layer in their span");
    });
  });
  const references = new Set<string>();
  const logicalPorts = new Set<string>();
  board.devices.forEach((device, index) => {
    const path = `devices[${index}]`;
    const footprint = footprints.get(device.footprintId);
    if (!footprint) issue(`${path}.footprintId`, "Unknown footprint");
    if (references.has(device.reference)) issue(`${path}.reference`, "Duplicate device reference");
    references.add(device.reference);
    device.pinBindings.forEach((binding, bindingIndex) => {
      const bindingPath = `${path}.pinBindings[${bindingIndex}]`;
      if (!footprint?.pads.some((pad) => pad.packagePin === binding.packagePin))
        issue(`${bindingPath}.packagePin`, "Package pin is missing from footprint");
      const logicalKey = `${binding.circuitId}\u0000${binding.componentId}\u0000${binding.portId}\u0000${binding.bit ?? "scalar"}`;
      if (logicalPorts.has(logicalKey)) issue(bindingPath, "Logical port/bit is mapped to multiple physical pins");
      logicalPorts.add(logicalKey);
    });
  });
  const pinNets = new Map<string, string>();
  board.nets.forEach((net, index) => {
    net.pins.forEach((pin, pinIndex) => {
      const path = `nets[${index}].pins[${pinIndex}]`;
      const device = devices.get(pin.deviceId);
      const footprint = device ? footprints.get(device.footprintId) : undefined;
      if (!device) issue(`${path}.deviceId`, "Unknown device");
      else if (!footprint?.pads.some((pad) => pad.packagePin === pin.packagePin)) issue(`${path}.packagePin`, "Unknown package pin");
      const key = `${pin.deviceId}\u0000${pin.packagePin}`;
      if (pinNets.has(key)) issue(path, pinNets.get(key) === net.id ? "Duplicate net pin" : "Package pin belongs to multiple nets");
      pinNets.set(key, net.id);
    });
  });
  board.tracks.forEach((track, index) => {
    if (!nets.has(track.netId)) issue(`tracks[${index}].netId`, "Unknown net");
    if (!copper.has(track.copperLayerId)) issue(`tracks[${index}].copperLayerId`, "Unknown copper layer");
    if (track.pointsMm.some((point, pointIndex) => pointIndex > 0 && distance(point, track.pointsMm[pointIndex - 1]!) < BOARD_EPSILON_MM))
      issue(`tracks[${index}].pointsMm`, "Consecutive route points must be distinct");
  });
  board.vias.forEach((via, index) => {
    const path = `vias[${index}]`;
    if (!nets.has(via.netId)) issue(`${path}.netId`, "Unknown net");
    if (!copper.has(via.startCopperLayerId) || !copper.has(via.endCopperLayerId) || via.startCopperLayerId === via.endCopperLayerId)
      issue(path, "Via span requires two distinct known copper layers");
    if (via.drillDiameterMm >= via.padDiameterMm) issue(`${path}.drillDiameterMm`, "Via drill must be smaller than copper pad");
  });
  return issues.length ? err(issues) : ok(board);
}
