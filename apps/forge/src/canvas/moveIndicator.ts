import { partBounds, placedPins } from "../model/geometry";
import { partGeom } from "../model/library";
import type { Circuit, Part, Project, Rot, Vec, Wire } from "../model/types";
import { nearestFreeSpot, takenBoxes, type Box } from "./freeSpot";
import { pickWire, type Scene } from "./scene";
import { wireBranchAt, wireBranchLeg, wireBranchVia } from "./wireBranch";

export interface IndicatorAttachment {
  part: Part;
  wire: Omit<Wire, "id">;
  sourceWire: string;
  sourcePart: Part;
  point: Vec;
  leg: Vec[];
}

/** A move may attach an unconnected reader, never resize it or change its existing source. */
export function planIndicatorAttachment(circuit: Circuit, project: Project, part: Part, pointer: Vec, tolerance: number, scene: Scene): IndicatorAttachment | null {
  if (project.workshop || part.locked || !["led", "probe", "hex"].includes(part.kind)) return null;
  if (circuit.wires.some((wire) => wire.to.part === part.id)) return null;
  const inputs = partGeom(part, project).pins.filter((pin) => pin.dir === "in");
  if (inputs.length !== 1) return null;
  const input = inputs[0]!;
  const route = pickWire(scene, pointer, tolerance);
  if (!route || route.wire.from.part === part.id || !circuit.wires.some((wire) => wire.id === route.wire.id)) return null;
  const source = scene.pinByKey.get(`${route.wire.from.part}:${route.wire.from.pin}`);
  const sourcePart = circuit.parts.find((candidate) => candidate.id === route.wire.from.part);
  if (!source || !sourcePart || source.spec.width !== input.width) return null;
  const branch = wireBranchAt(route, pointer);
  if (!branch) return null;

  // These indicators have a left-side input. Face it toward the conductor with a two-cell stem.
  const rotation: Rot = branch.horizontal ? 3 : 0;
  const preview = { ...part, x: 0, y: 0, rot: rotation };
  const terminal = placedPins(preview, project).find((pin) => pin.spec.id === input.id)!;
  const bounds = partBounds(preview, project);
  const x = Math.round(branch.point.x - terminal.dir.x * 2 - terminal.pos.x);
  const y = Math.round(branch.point.y - terminal.dir.y * 2 - terminal.pos.y);
  // Reserve the through-wire too: a collision nudge must not put the lens over its conductor.
  const conductor: Box[] = route.pts.slice(1).map((b, index) => {
    const a = route.pts[index]!;
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.max(0.01, Math.abs(a.x - b.x)), h: Math.max(0.01, Math.abs(a.y - b.y)) };
  });
  const spot = nearestFreeSpot(x, y, { w: bounds.w, h: bounds.h + 1 }, [...takenBoxes(circuit.parts.filter((candidate) => candidate.id !== part.id), project), ...conductor]);
  const attached = { ...part, ...spot, rot: rotation };
  const pin = placedPins(attached, project).find((pin) => pin.spec.id === input.id)!;
  return {
    part: attached,
    wire: { from: { ...route.wire.from }, to: { part: part.id, pin: input.id }, via: wireBranchVia(branch, pin) },
    sourceWire: route.wire.id,
    sourcePart,
    point: branch.point,
    leg: wireBranchLeg(branch, pin),
  };
}

/** Apply with live() before endGesture(), so moving and connecting are one Undo. */
export function applyIndicatorAttachment(circuit: Circuit, plan: IndicatorAttachment, wireId: string): Circuit {
  const current = circuit.parts.find((part) => part.id === plan.part.id);
  const source = circuit.wires.find((wire) => wire.id === plan.sourceWire);
  const sourcePart = circuit.parts.find((part) => part.id === plan.sourcePart.id);
  if (!current || current.locked || current.kind !== plan.part.kind || current.props !== plan.part.props || !source || !sourcePart || sourcePart.kind !== plan.sourcePart.kind || sourcePart.props !== plan.sourcePart.props ||
    source.from.part !== plan.wire.from.part || source.from.pin !== plan.wire.from.pin ||
    circuit.wires.some((wire) => wire.to.part === current.id || wire.id === wireId)) return circuit;
  return {
    ...circuit,
    parts: circuit.parts.map((part) => part.id === current.id ? { ...part, x: plan.part.x, y: plan.part.y, rot: plan.part.rot } : part),
    wires: [...circuit.wires, { ...plan.wire, id: wireId }],
  };
}
