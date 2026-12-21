import { partGeom } from "./library";
import type { Circuit, Part, PinRef, Project } from "./types";

const GATES = new Set(["and", "or", "not", "buf", "nand", "nor", "xor", "xnor"]);
export const canOpenGateCircuit = (part: Part) => GATES.has(part.kind);

/** Repair the old inspection wrappers while retaining every definition for recovery. */
export function restoreLegacyGateSymbols(project: Project): Project {
  let changed = false;
  const circuits = Object.fromEntries(Object.entries(project.circuits).map(([id, circuit]) => {
    let updated = false;
    const parts = circuit.parts.map(part => {
      if (part.kind !== "chip" || part.locked) return part;
      const gate = wrappedGate(part, project);
      const definition = project.circuits[String(part.props.circuit)];
      if (!gate || definition?.versions?.length || definition?.name !== gate.kind.toUpperCase() || (part.label && part.label !== gate.kind.toUpperCase())) return part;
      updated = changed = true;
      return gate;
    });
    return [id, updated ? { ...circuit, parts } : circuit];
  }));
  return changed ? { ...project, circuits } : project;
}

/** Recognize the old one-gate exploration wrappers, without guessing from their name. */
export function wrappedGate(part: Part, project: Project, seen = new Set<string>()): Part | null {
  if (part.kind !== "chip") return canOpenGateCircuit(part) ? part : null;
  const id = String(part.props.circuit), circuit = project.circuits[id];
  if (!circuit || seen.has(id) || circuit.notes.length || circuit.pinOrder) return null;
  const next = new Set(seen).add(id);
  const inner = circuit.parts.find(p => p.id === "g0");
  const gate = inner && wrappedGate(inner, project, next);
  if (!gate || circuit.glyph !== gate.kind.toUpperCase()) return null;
  const pins = partGeom(gate, project).pins;
  const inputs = pins.filter(p => p.dir === "in"), output = pins.find(p => p.dir === "out");
  if (!output || circuit.parts.length !== inputs.length + 2 || circuit.wires.length !== inputs.length + 1) return null;
  const expected = inputs.map(pin => ({ from: { part: pin.id, pin: "o" }, to: { part: "g0", pin: pin.id } }));
  expected.push({ from: { part: "g0", pin: output.id }, to: { part: output.id, pin: "i" } });
  for (const pin of inputs) {
    const boundary = circuit.parts.find(p => p.id === pin.id);
    if (!boundary || boundary.rot !== 0 || boundary.kind !== (pin.width === 1 ? "switch" : "number") || Number(boundary.props.bits ?? 1) !== pin.width) return null;
  }
  const sink = circuit.parts.find(p => p.id === output.id);
  if (!sink || sink.kind !== (output.width === 1 ? "led" : "probe") || Number(sink.props.bits ?? 1) !== output.width) return null;
  if (!expected.every(e => circuit.wires.some(w => w.from.part === e.from.part && w.from.pin === e.from.pin && w.to.part === e.to.part && w.to.pin === e.to.pin))) return null;
  return { ...part, kind: gate.kind, props: { ...gate.props }, label: part.label === gate.kind.toUpperCase() ? undefined : part.label };
}

/** A Boolean implementation with real boundary pins, editable through ordinary chip tools. */
export function buildGateCircuit(part: Part, project: Project, id: string): Circuit | null {
  if (!canOpenGateCircuit(part)) return null;
  const pins = partGeom(part, project).pins;
  const inputs = pins.filter(pin => pin.dir === "in"), output = pins.find(pin => pin.dir === "out")!;
  const bits = output.width;
  const parts: Part[] = inputs.map((pin, index) => ({ id: pin.id, kind: bits === 1 ? "switch" : "number", x: 0, y: 2 + index * 6, rot: 0, props: { bits }, label: pin.label || String.fromCharCode(65 + index) }));
  const wires: Circuit["wires"] = [];
  const depths = new Map(parts.map(input => [input.id, 0]));
  const columns = new Map<number, number>();
  let counter = 0, maxDepth = 0;
  const gate = (kind: "and" | "or" | "not" | "nand", args: PinRef[]): PinRef => {
    const depth = 1 + Math.max(...args.map(arg => depths.get(arg.part)!));
    const row = columns.get(depth) ?? 0; columns.set(depth, row + 1);
    const gateId = `g${counter++}`;
    // Offset stage rows so unrelated source and destination runs cannot coincide.
    parts.push({ id: gateId, kind, x: 8 + depth * 8, y: 2 + row * 6 + depth * .5, rot: 0, props: { bits, inputs: args.length } });
    depths.set(gateId, depth); maxDepth = Math.max(maxDepth, depth);
    args.forEach((from, index) => wires.push({ id: `w${wires.length}`, from, to: { part: gateId, pin: `i${index}` } }));
    return { part: gateId, pin: "o" };
  };
  const boundaryRefs = parts.map(input => ({ part: input.id, pin: "o" }));
  const invert = (from: PinRef) => gate("not", [from]);
  const refs = boundaryRefs.map((ref, index) => !["not", "buf"].includes(part.kind) && (Number(part.props.negate ?? 0) >>> index & 1) ? invert(ref) : ref);
  const xor = (a: PinRef, b: PinRef) => {
    // Keep each inverter on its own input's row; swapping them makes independent trunks overlap.
    const notA = invert(a), notB = invert(b);
    return gate("or", [gate("and", [a, notB]), gate("and", [notA, b])]);
  };
  let result: PinRef;
  if (part.kind === "not") result = gate("nand", [refs[0]!, refs[0]!]);
  else if (part.kind === "buf") result = invert(invert(refs[0]!));
  else if (part.kind === "xor" || part.kind === "xnor") {
    result = refs.slice(1).reduce((a, b) => xor(a, b), refs[0]!);
    if (part.kind === "xnor") result = invert(result);
  } else if (part.kind === "and") result = invert(gate("nand", refs));
  else if (part.kind === "or") result = gate("nand", refs.map(invert));
  else {
    result = gate(part.kind === "nand" ? "and" : "or", refs);
    if (part.kind === "nand" || part.kind === "nor") result = invert(result);
  }
  parts.push({ id: output.id, kind: bits === 1 ? "led" : "probe", x: 16 + (maxDepth + 1) * 8, y: 2, rot: 0, props: { bits }, label: output.label || "Y" });
  wires.push({ id: `w${wires.length}`, from: result, to: { part: output.id, pin: "i" } });
  return { id, name: part.label || part.kind.toUpperCase(), glyph: part.kind.toUpperCase(), isChip: true, parts, wires, notes: [] };
}
