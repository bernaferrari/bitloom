import { rotateLocal } from "../model/geometry";
import { G, type Vec } from "../model/types";
import { gateGeom, rotTransform } from "../render/PartBody";
import { gateJunction, type GateJunction } from "../render/gateJunction";
import type { SignalDisplay } from "../render/signalPresentation";
import type { PartInfo, PinInfo } from "./scene";

export interface GateRoadLane {
  pin: PinInfo;
  points: readonly Vec[];
  valueAt: Vec;
}
export interface GateRoadGeometry {
  part: PartInfo;
  name: string;
  junction: GateJunction;
  body: ReturnType<typeof gateGeom>;
  bodyTransform: string;
  width: number;
  height: number;
  station: Vec;
  inversion: Vec | null;
  inputs: readonly GateRoadLane[];
  output: GateRoadLane;
}
export interface ObservedGateRoad {
  geometry: GateRoadGeometry;
  inputs: readonly { lane: GateRoadLane; value: SignalDisplay }[];
  output: { lane: GateRoadLane; value: SignalDisplay };
}

const cached = new WeakMap<PartInfo, GateRoadGeometry | null>();

/** Inset roads follow real placed pins and rotations; a junction only explains the primitive's rule. */
export function gateRoadGeometry(part: PartInfo): GateRoadGeometry | null {
  if (cached.has(part)) return cached.get(part)!;
  const inputs = part.pins.filter((pin) => pin.spec.dir === "in");
  const outputs = part.pins.filter((pin) => pin.spec.dir === "out");
  const junction = gateJunction(part.part.kind, inputs.length);
  if (!junction || outputs.length !== 1 || part.pins.some((pin) => pin.spec.width !== 1)) {
    cached.set(part, null);
    return null;
  }
  const width = part.geom.w * G;
  const height = part.geom.h * G;
  const body = gateGeom(part.part.kind, width, height);
  const world = (x: number, y: number): Vec => {
    const point = rotateLocal({ x: x / G, y: y / G }, part.geom.w, part.geom.h, part.part.rot);
    return { x: (part.part.x + point.x) * G, y: (part.part.y + point.y) * G };
  };
  const station = world(body.bw * (junction.rule === "flip" || junction.rule === "pass" ? 0.35 : 0.43), height / 2);
  const inversion = junction.inverted ? world(body.bw * 0.83, height / 2) : null;
  const pinPoint = (pin: PinInfo): Vec => ({ x: pin.pos.x * G, y: pin.pos.y * G });
  const inward = (pin: PinInfo, distance: number): Vec => ({ x: pin.pos.x * G - pin.dir.x * distance, y: pin.pos.y * G - pin.dir.y * distance });
  const inputLanes = inputs.map((pin): GateRoadLane => ({ pin, points: [pinPoint(pin), inward(pin, Math.min(12, width * 0.24)), station], valueAt: inward(pin, 6) }));
  const outputPin = outputs[0]!;
  const output: GateRoadLane = { pin: outputPin, points: inversion ? [station, inversion, pinPoint(outputPin)] : [station, pinPoint(outputPin)], valueAt: inward(outputPin, 8) };
  const geometry: GateRoadGeometry = {
    part,
    name: part.part.kind.toUpperCase(),
    junction,
    body,
    bodyTransform: `translate(${part.part.x * G} ${part.part.y * G}) ${rotTransform(part.part.rot, part.geom.w, part.geom.h)}`,
    width,
    height,
    station,
    inversion,
    inputs: inputLanes,
    output,
  };
  cached.set(part, geometry);
  return geometry;
}

/** The caller supplies its already capped, cached focus; buses and unsupported parity gates retain their old view. */
export function gateRoadFaces(focused: readonly PartInfo[]): readonly GateRoadGeometry[] {
  if (!focused.length) return [];
  const faces: GateRoadGeometry[] = [];
  for (const part of focused.slice(0, 32)) {
    const geometry = gateRoadGeometry(part);
    if (geometry) faces.push(geometry);
  }
  return faces;
}

/** No intermediate logic value is invented, including before an inversion stage. */
export function observeGateRoad(geometry: GateRoadGeometry, read: (pin: PinInfo) => SignalDisplay): ObservedGateRoad {
  return { geometry, inputs: geometry.inputs.map((lane) => ({ lane, value: read(lane.pin) })), output: { lane: geometry.output, value: read(geometry.output.pin) } };
}
