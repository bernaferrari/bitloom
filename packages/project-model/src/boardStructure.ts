import type { ValidationIssue } from "./types";

export function boardRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Structural checks precede reference/geometry checks so imported malformed JSON cannot throw. */
export function boardStructureIssues(input: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const issue = (path: string, message: string) => issues.push({ path, message });
  const text = (value: unknown, path: string) => {
    if (typeof value !== "string" || !value.trim()) issue(path, "Non-empty string required");
  };
  const number = (value: unknown, path: string, positive = false) => {
    if (typeof value !== "number" || !Number.isFinite(value) || (positive && value <= 0))
      issue(path, positive ? "Finite positive millimeters required" : "Finite number required");
  };
  const point = (value: unknown, path: string, positive = false) => {
    if (!boardRecord(value)) { issue(path, "Point {x,y} required"); return; }
    number(value.x, `${path}.x`, positive);
    number(value.y, `${path}.y`, positive);
  };
  const records = (value: unknown, path: string, check: (item: Record<string, unknown>, path: string) => void) => {
    if (!Array.isArray(value)) { issue(path, "Array required"); return; }
    value.forEach((item, index) => {
      const itemPath = `${path}[${index}]`;
      if (!boardRecord(item)) issue(itemPath, "Object required"); else check(item, itemPath);
    });
  };
  const boolean = (value: unknown, path: string) => {
    if (value !== undefined && typeof value !== "boolean") issue(path, "Boolean required");
  };
  if (!boardRecord(input)) return [{ path: "", message: "Board must be an object" }];
  text(input.id, "id");
  text(input.name, "name");
  if (input.units !== "mm") issue("units", "Physical boards use millimeters");
  if (!Array.isArray(input.outlineMm) || input.outlineMm.length < 3) issue("outlineMm", "At least three polygon vertices required");
  else input.outlineMm.forEach((value, index) => point(value, `outlineMm[${index}]`));
  records(input.stackup, "stackup", (layer, path) => {
    text(layer.id, `${path}.id`);
    text(layer.name, `${path}.name`);
    number(layer.thicknessMm, `${path}.thicknessMm`, true);
    if (layer.kind !== "copper" && layer.kind !== "dielectric") issue(`${path}.kind`, "Copper or dielectric required");
    if (layer.kind === "dielectric") text(layer.material, `${path}.material`);
    if (layer.color !== undefined) text(layer.color, `${path}.color`);
  });
  records(input.footprints, "footprints", (footprint, path) => {
    text(footprint.id, `${path}.id`);
    text(footprint.name, `${path}.name`);
    records(footprint.pads, `${path}.pads`, (pad, padPath) => {
      text(pad.id, `${padPath}.id`);
      text(pad.packagePin, `${padPath}.packagePin`);
      point(pad.positionMm, `${padPath}.positionMm`);
      point(pad.sizeMm, `${padPath}.sizeMm`, true);
      if (pad.shape !== "circle" && pad.shape !== "rect") issue(`${padPath}.shape`, "Circle or rect required");
      if (!Array.isArray(pad.copperLayerIds) || !pad.copperLayerIds.length) issue(`${padPath}.copperLayerIds`, "Copper layers required");
      else pad.copperLayerIds.forEach((id, index) => text(id, `${padPath}.copperLayerIds[${index}]`));
      if (pad.drillDiameterMm !== undefined) number(pad.drillDiameterMm, `${padPath}.drillDiameterMm`, true);
    });
  });
  records(input.devices, "devices", (device, path) => {
    text(device.id, `${path}.id`);
    text(device.reference, `${path}.reference`);
    text(device.footprintId, `${path}.footprintId`);
    point(device.positionMm, `${path}.positionMm`);
    number(device.rotationDeg, `${path}.rotationDeg`);
    if (device.side !== "top" && device.side !== "bottom") issue(`${path}.side`, "Top or bottom required");
    records(device.pinBindings, `${path}.pinBindings`, (binding, bindingPath) => {
      for (const key of ["circuitId", "componentId", "portId", "packagePin"])
        text(binding[key], `${bindingPath}.${key}`);
      if (binding.unitId !== undefined) text(binding.unitId, `${bindingPath}.unitId`);
      if (binding.bit !== undefined && (!Number.isSafeInteger(binding.bit) || Number(binding.bit) < 0))
        issue(`${bindingPath}.bit`, "Non-negative integer bus bit required");
    });
    if (device.body !== undefined) {
      if (!boardRecord(device.body)) issue(`${path}.body`, "Package envelope required");
      else for (const key of ["widthMm", "depthMm", "heightMm"]) number(device.body[key], `${path}.body.${key}`, true);
    }
  });
  records(input.nets, "nets", (net, path) => {
    text(net.id, `${path}.id`);
    text(net.name, `${path}.name`);
    records(net.pins, `${path}.pins`, (pin, pinPath) => {
      text(pin.deviceId, `${pinPath}.deviceId`);
      text(pin.packagePin, `${pinPath}.packagePin`);
    });
  });
  records(input.tracks, "tracks", (track, path) => {
    for (const key of ["id", "netId", "copperLayerId"]) text(track[key], `${path}.${key}`);
    number(track.widthMm, `${path}.widthMm`, true);
    boolean(track.locked, `${path}.locked`);
    if (!Array.isArray(track.pointsMm) || track.pointsMm.length < 2) issue(`${path}.pointsMm`, "At least two route points required");
    else track.pointsMm.forEach((value, index) => point(value, `${path}.pointsMm[${index}]`));
  });
  records(input.vias, "vias", (via, path) => {
    for (const key of ["id", "netId", "startCopperLayerId", "endCopperLayerId"]) text(via[key], `${path}.${key}`);
    point(via.positionMm, `${path}.positionMm`);
    number(via.drillDiameterMm, `${path}.drillDiameterMm`, true);
    number(via.padDiameterMm, `${path}.padDiameterMm`, true);
    boolean(via.locked, `${path}.locked`);
  });
  if (!boardRecord(input.rules)) issue("rules", "Board rules required");
  else {
    for (const key of ["clearanceMm", "edgeClearanceMm"] as const) {
      number(input.rules[key], `rules.${key}`);
      if (typeof input.rules[key] === "number" && input.rules[key] < 0) issue(`rules.${key}`, "Non-negative millimeters required");
    }
    number(input.rules.minTrackWidthMm, "rules.minTrackWidthMm", true);
  }
  return issues;
}
