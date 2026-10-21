import { inspectBoard, validateBoard, type BoardDocument, type BoardNet, type BoardPinRef, type BoardTrack } from "@signal-foundry/project-model";
import { partGeom, propsOf } from "./library";
import type { Project } from "./types";

/** TI SCLS181H, table 5-1, N (PDIP-14). No generic gate is silently assigned a package. */
export const NAND_PACKAGE = {
  manufacturer: "Texas Instruments", device: "SN74HC00N", package: "PDIP-14",
  datasheet: "https://www.ti.com/lit/ds/symlink/sn74hc00.pdf",
  pinout: ["1A", "1B", "1Y", "2A", "2B", "2Y", "GND", "3Y", "3A", "3B", "4Y", "4A", "4B", "VCC"],
  units: [[1, 2, 3], [4, 5, 6], [9, 10, 8], [12, 13, 11]],
} as const;

export interface NandRealization {
  version: 1;
  source: { circuit: string; part: string; instancePath: string[]; signature: string };
  board: BoardDocument;
  supply: { volts: 3.3; positivePin: "14"; groundPin: "7" };
}

/** Imported and older saves may contain incomplete optional realization metadata. */
export function validNandRealization(value: unknown): value is NandRealization {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<NandRealization>;
  const source = candidate.source;
  const structure = candidate.version === 1 && !!source && typeof source.circuit === "string" && typeof source.part === "string"
    && typeof source.signature === "string" && Array.isArray(source.instancePath) && source.instancePath.every((id) => typeof id === "string")
    && candidate.supply?.volts === 3.3 && candidate.supply.positivePin === "14" && candidate.supply.groundPin === "7"
    && validateBoard(candidate.board).ok;
  if (!structure || !candidate.board || !source) return false;
  const board = candidate.board;
  const device = board.devices.find((item) => item.id === "u1");
  const footprint = board.footprints.find((item) => item.id === device?.footprintId);
  if (!device || !footprint || footprint.pads.length !== 14 || NAND_PACKAGE.pinout.some((_name, index) => !footprint.pads.some((pad) => pad.packagePin === String(index + 1)))) return false;
  if (device.pinBindings.length !== 3 || ["i0", "i1", "o"].some((port, index) => !device.pinBindings.some((binding) => binding.portId === port
    && binding.packagePin === String(index + 1) && binding.componentId === source.part && binding.circuitId === source.circuit && binding.unitId === "A" && binding.bit === 0))) return false;
  const netFor = (deviceId: string, pin: string) => board.nets.find((net) => net.pins.some((entry) => entry.deviceId === deviceId && entry.packagePin === pin));
  const ground = netFor("u1", "7"), supply = netFor("u1", "14");
  if (!ground || !supply || ground === supply || ground.name !== "GND" || supply.name !== "+3V3") return false;
  if ([4, 5, 9, 10, 12, 13].some((pin) => netFor("u1", String(pin)) !== ground)) return false;
  if ([6, 8, 11].some((pin) => netFor("u1", String(pin)))) return false;
  if (netFor("c1", "1") !== supply || netFor("c1", "2") !== ground || netFor("j4", "1") !== ground || netFor("j5", "1") !== supply) return false;
  return ["1", "2", "3"].every((pin, index) => {
    const net = netFor("u1", pin);
    return !!net && net !== ground && net !== supply && netFor(`j${index + 1}`, "1") === net;
  }) && new Set(["1", "2", "3"].map((pin) => netFor("u1", pin)?.id)).size === 3;
}

/** Conservative electrical revision: moves/notes do not stale a mapping; topology/properties do. */
function signature(project: Project) {
  return JSON.stringify(Object.values(project.circuits).sort((a, b) => a.id.localeCompare(b.id)).map((circuit) => ({
    id: circuit.id,
    parts: [...circuit.parts].sort((a, b) => a.id.localeCompare(b.id)).map((part) => ({ id: part.id, kind: part.kind, props: propsOf(part) })),
    wires: [...circuit.wires].sort((a, b) => a.id.localeCompare(b.id)).map((wire) => ({ from: wire.from, to: wire.to })),
  })));
}

export function canRealizeNand(project: Project, circuitId: string, partId: string, instancePath: readonly string[] = []) {
  // This first bridge deliberately packages one root occurrence with a three-signal test header.
  // Placed child instances need additional boundary net mapping before this can expand safely.
  if (instancePath.length || circuitId !== project.main) return false;
  const part = project.circuits[circuitId]?.parts.find((candidate) => candidate.id === partId);
  if (!part || part.kind !== "nand") return false;
  const pins = partGeom(part, project).pins;
  return pins.length === 3 && pins.every((pin) => pin.width === 1);
}

export function realizationIsCurrent(project: Project, realization: NandRealization) {
  return validNandRealization(realization) && canRealizeNand(project, realization.source.circuit, realization.source.part, realization.source.instancePath)
    && realization.source.signature === signature(project);
}

export function realizeNand(project: Project, circuitId: string, partId: string): NandRealization | null {
  if (!canRealizeNand(project, circuitId, partId)) return null;
  const pin = (deviceId: string, packagePin: string): BoardPinRef => ({ deviceId, packagePin });
  const nets: BoardNet[] = [
    { id: "a", name: "A", pins: [pin("u1", "1"), pin("j1", "1")] },
    { id: "b", name: "B", pins: [pin("u1", "2"), pin("j2", "1")] },
    { id: "y", name: "Y", pins: [pin("u1", "3"), pin("j3", "1")] },
    { id: "vcc", name: "+3V3", pins: [pin("u1", "14"), pin("j5", "1"), pin("c1", "1")] },
    { id: "gnd", name: "GND", pins: [7, 4, 5, 9, 10, 12, 13].map((number) => pin("u1", String(number))).concat([pin("j4", "1"), pin("c1", "2")]) },
  ];
  const tracks: BoardTrack[] = [];
  const track = (id: string, netId: string, layer: "top" | "bottom", points: [number, number][]) => tracks.push({
    id, netId, copperLayerId: layer, widthMm: 0.3, pointsMm: points.map(([x, y]) => ({ x, y })),
  });
  for (const [n, net] of ["a", "b", "y"].entries()) track(`signal-${net}`, net, "top", [[10, 14.38 + n * 2.54], [21.19, 14.38 + n * 2.54]]);
  track("vcc", "vcc", "top", [[28.81, 14.38], [36, 14.38]]);
  track("decouple-power", "vcc", "top", [[33, 10], [34, 10], [34, 14.38]]);
  track("ground-header", "gnd", "bottom", [[10, 29.62], [21.19, 29.62]]);
  track("ground-spine", "gnd", "bottom", [[19, 22], [19, 33], [38, 33], [38, 10], [35.54, 10]]);
  track("ground-right", "gnd", "bottom", [[32, 16.92], [32, 33]]);
  for (const [n, y] of [22, 24.54, 29.62].entries()) track(`ground-left-${n}`, "gnd", "bottom", [[19, y], [21.19, y]]);
  for (const [n, y] of [16.92, 19.46, 24.54, 27.08].entries()) track(`ground-right-${n}`, "gnd", "bottom", [[28.81, y], [32, y]]);
  const layers = ["top", "bottom"];
  const pad = (number: string, x: number, y: number) => ({ id: `pad-${number}`, packagePin: number,
    positionMm: { x, y }, sizeMm: { x: 1.6, y: 1.6 }, shape: number === "1" ? "rect" as const : "circle" as const,
    copperLayerIds: layers, drillDiameterMm: 0.8 });
  const board: BoardDocument = {
    id: "nand-test-board", name: "SN74HC00N NAND test board", units: "mm",
    outlineMm: [{ x: 0, y: 0 }, { x: 48, y: 0 }, { x: 48, y: 40 }, { x: 0, y: 40 }],
    stackup: [
      { id: "top", name: "Top copper", kind: "copper", thicknessMm: 0.035 },
      { id: "core", name: "FR-4", kind: "dielectric", thicknessMm: 1.53, material: "FR-4" },
      { id: "bottom", name: "Bottom copper", kind: "copper", thicknessMm: 0.035 },
    ],
    footprints: [
      { id: "dip14", name: "PDIP-14 · 7.62 mm rows · prototype pads", pads: Array.from({ length: 14 }, (_, index) => {
        const number = index + 1;
        return pad(String(number), number <= 7 ? -3.81 : 3.81, ((number <= 7 ? number - 1 : 14 - number) - 3) * 2.54);
      }) },
      { id: "header", name: "Single plated test point", pads: [pad("1", 0, 0)] },
      { id: "capacitor", name: "100 nF · radial prototype · 2.54 mm pitch", pads: [pad("1", 0, 0), pad("2", 2.54, 0)] },
    ],
    devices: [
      { id: "u1", reference: "U1", footprintId: "dip14", positionMm: { x: 25, y: 22 }, rotationDeg: 0, side: "top",
        pinBindings: ["i0", "i1", "o"].map((portId, index) => ({ circuitId, componentId: partId, portId, packagePin: String(index + 1), unitId: "A", bit: 0 })),
        body: { widthMm: 6.4, depthMm: 19.3, heightMm: 5.08 } },
      ...[...["a", "b", "y"].map((net, index) => ({ id: `j${index + 1}`, x: 10, y: 14.38 + index * 2.54, net })),
        { id: "j4", x: 10, y: 29.62, net: "gnd" }, { id: "j5", x: 36, y: 14.38, net: "vcc" }].map((header) => ({
        id: header.id, reference: header.id.toUpperCase(), footprintId: "header", positionMm: { x: header.x, y: header.y }, rotationDeg: 0, side: "top" as const, pinBindings: [],
      })),
      { id: "c1", reference: "C1", footprintId: "capacitor", positionMm: { x: 33, y: 10 }, rotationDeg: 0, side: "top", pinBindings: [] },
    ], nets, tracks, vias: [], rules: { clearanceMm: 0.2, edgeClearanceMm: 0.3, minTrackWidthMm: 0.25 },
  };
  const valid = validateBoard(board);
  if (!valid.ok || inspectBoard(board).issues.some((issue) => issue.severity === "error")) return null;
  return { version: 1, source: { circuit: circuitId, part: partId, instancePath: [], signature: signature(project) }, board,
    supply: { volts: 3.3, positivePin: "14", groundPin: "7" } };
}
