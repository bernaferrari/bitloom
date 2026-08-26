import type { LogisimTruthVector, LogicLevel } from "./corpus";
import type { LogisimCircuit, LogisimComponent, LogisimPoint, LogisimProject } from "./model";
import { portsForComponent, type ComponentPort } from "./ports";

export type TruthRun = Readonly<{ ok: true }> | Readonly<{ ok: false; reason: string }>;

type Placed = Readonly<{
  component: LogisimComponent;
  ports: readonly ComponentPort[];
}>;

function pointKey(point: LogisimPoint): string {
  return `${point.x},${point.y}`;
}

function not1(value: LogicLevel): LogicLevel {
  if (value === "0") return "1";
  if (value === "1") return "0";
  return "X";
}

function and2(a: LogicLevel, b: LogicLevel): LogicLevel {
  if (a === "0" || b === "0") return "0";
  if (a === "1" && b === "1") return "1";
  return "X";
}

function or2(a: LogicLevel, b: LogicLevel): LogicLevel {
  if (a === "1" || b === "1") return "1";
  if (a === "0" && b === "0") return "0";
  return "X";
}

function xor2(a: LogicLevel, b: LogicLevel): LogicLevel {
  if ((a === "0" && b === "0") || (a === "1" && b === "1")) return "0";
  if ((a === "0" && b === "1") || (a === "1" && b === "0")) return "1";
  return "X";
}

function gateOutput(typeId: string, inputs: readonly LogicLevel[]): LogicLevel {
  const a = inputs[0] ?? "X";
  const b = inputs[1] ?? "X";
  if (typeId === "C-NOT") return not1(a);
  if (typeId === "C-AND") return and2(a, b);
  if (typeId === "C-OR") return or2(a, b);
  if (typeId === "C-XOR") return xor2(a, b);
  if (typeId === "C-NAND") return not1(and2(a, b));
  if (typeId === "C-NOR") return not1(or2(a, b));
  if (typeId === "C-XNOR") return not1(xor2(a, b));
  return "X";
}

function mainCircuit(project: LogisimProject): LogisimCircuit | undefined {
  return project.circuits.find((circuit) => circuit.name === project.mainCircuit);
}

function place(circuit: LogisimCircuit): Placed[] | string {
  const placed: Placed[] = [];
  for (const component of circuit.components) {
    if (component.mapping.classification === "unsupported") {
      return `unsupported ${component.name}`;
    }
    if (component.subcircuitRef) return `hierarchy ${component.subcircuitRef} is not flattened`;
    const ports = portsForComponent(component);
    if (!ports) return `no ports for ${component.name}`;
    placed.push({ component, ports });
  }
  return placed;
}

function netMap(circuit: LogisimCircuit, placed: readonly Placed[]): Map<string, string> {
  const parent = new Map<string, string>();
  function find(id: string): string {
    const current = parent.get(id) ?? id;
    if (current === id) return id;
    const root = find(current);
    parent.set(id, root);
    return root;
  }
  function union(left: string, right: string): void {
    const leftRoot = find(left);
    const rightRoot = find(right);
    if (leftRoot !== rightRoot) parent.set(rightRoot, leftRoot);
  }
  for (const item of placed) {
    for (const port of item.ports) {
      const key = `port:${item.component.id}:${port.id}`;
      parent.set(key, key);
      const point = `pt:${pointKey(port.point)}`;
      if (!parent.has(point)) parent.set(point, point);
      union(key, point);
    }
  }
  for (const wire of circuit.wires) {
    if (!wire.from || !wire.to) continue;
    const from = `pt:${pointKey(wire.from)}`;
    const to = `pt:${pointKey(wire.to)}`;
    if (!parent.has(from)) parent.set(from, from);
    if (!parent.has(to)) parent.set(to, to);
    union(from, to);
  }
  const nets = new Map<string, string>();
  for (const item of placed) {
    for (const port of item.ports) {
      nets.set(`${item.component.id}:${port.id}`, find(`port:${item.component.id}:${port.id}`));
    }
  }
  return nets;
}

function portNet(
  nets: Map<string, string>,
  component: LogisimComponent,
  portId: string,
): string | undefined {
  return nets.get(`${component.id}:${portId}`);
}

type EvalState = Readonly<{
  placed: readonly Placed[];
  nets: Map<string, string>;
  registers: Map<string, LogicLevel>;
  clocks: Map<string, LogicLevel>;
}>;

function evaluateStep(
  state: EvalState,
  inputs: Readonly<Record<string, LogicLevel>>,
): Map<string, LogicLevel> {
  const { placed, nets, registers, clocks } = state;
  const values = new Map<string, LogicLevel>();
  for (const item of placed) {
    const label = item.component.label;
    const typeId = item.component.mapping.typeId;
    if ((typeId === "C-INPUT" || typeId === "C-CLOCK") && label && label in inputs) {
      const net = portNet(nets, item.component, "y");
      if (net) values.set(net, inputs[label]!);
    }
    if (typeId === "C-REGISTER") {
      const net = portNet(nets, item.component, "q");
      if (net) values.set(net, registers.get(item.component.id) ?? "0");
    }
  }

  for (let pass = 0; pass < 32; pass += 1) {
    let changed = false;
    for (const item of placed) {
      const typeId = item.component.mapping.typeId;
      if (!typeId || typeId === "C-INPUT" || typeId === "C-CLOCK" || typeId === "C-REGISTER") continue;
      if (typeId === "C-OUTPUT" || typeId === "C-LED" || typeId === "C-PROBE") continue;
      const inputValues = item.ports
        .filter((port) => port.direction === "in")
        .map((port) => values.get(portNet(nets, item.component, port.id) ?? "") ?? "X");
      const outNet = portNet(nets, item.component, "y");
      if (!outNet) continue;
      const next = gateOutput(typeId, inputValues);
      if (values.get(outNet) !== next) {
        values.set(outNet, next);
        changed = true;
      }
    }
    if (!changed) break;
  }

  for (const item of placed) {
    if (item.component.mapping.typeId !== "C-REGISTER") continue;
    const data = values.get(portNet(nets, item.component, "d") ?? "") ?? "X";
    const clock = values.get(portNet(nets, item.component, "clk") ?? "") ?? "X";
    const previousClock = clocks.get(item.component.id) ?? "0";
    const previousQ = registers.get(item.component.id) ?? "0";
    const nextQ = previousClock === "0" && clock === "1" ? data : previousQ;
    registers.set(item.component.id, nextQ);
    clocks.set(item.component.id, clock);
    const qNet = portNet(nets, item.component, "q");
    if (qNet) values.set(qNet, nextQ);
  }
  return values;
}

function readOutputs(
  placed: readonly Placed[],
  nets: Map<string, string>,
  values: Map<string, LogicLevel>,
  expected: Readonly<Record<string, LogicLevel>>,
): string | undefined {
  for (const [label, want] of Object.entries(expected)) {
    const item = placed.find(
      (candidate) =>
        candidate.component.label === label &&
        (candidate.component.mapping.typeId === "C-OUTPUT" ||
          candidate.component.mapping.typeId === "C-LED" ||
          candidate.component.mapping.typeId === "C-PROBE"),
    );
    if (!item) return `missing output ${label}`;
    const got = values.get(portNet(nets, item.component, "a") ?? "") ?? "X";
    if (got !== want) return `${label} expected ${want} got ${got}`;
  }
  return undefined;
}

function prepare(project: LogisimProject): { placed: Placed[]; nets: Map<string, string> } | string {
  const circuit = mainCircuit(project);
  if (!circuit) return `missing main circuit ${project.mainCircuit}`;
  const placed = place(circuit);
  if (typeof placed === "string") return placed;
  return { placed, nets: netMap(circuit, placed) };
}

export function runImportedTruth(
  project: LogisimProject,
  vectors: readonly LogisimTruthVector[],
): TruthRun {
  const prepared = prepare(project);
  if (typeof prepared === "string") return { ok: false, reason: prepared };
  const state: EvalState = {
    placed: prepared.placed,
    nets: prepared.nets,
    registers: new Map(),
    clocks: new Map(),
  };
  for (const vector of vectors) {
    const values = evaluateStep(state, vector.inputs);
    const mismatch = readOutputs(prepared.placed, prepared.nets, values, vector.outputs);
    if (mismatch) return { ok: false, reason: mismatch };
  }
  return { ok: true };
}

export function runImportedTiming(
  project: LogisimProject,
  steps: readonly LogisimTruthVector[],
): TruthRun {
  const prepared = prepare(project);
  if (typeof prepared === "string") return { ok: false, reason: prepared };
  const state: EvalState = {
    placed: prepared.placed,
    nets: prepared.nets,
    registers: new Map(),
    clocks: new Map(),
  };
  for (const step of steps) {
    const values = evaluateStep(state, step.inputs);
    const mismatch = readOutputs(prepared.placed, prepared.nets, values, step.outputs);
    if (mismatch) return { ok: false, reason: mismatch };
  }
  return { ok: true };
}
