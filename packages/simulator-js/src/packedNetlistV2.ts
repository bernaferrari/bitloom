import {
  PACKED_LOGIC_MAX_WIDTH,
  parsePackedLogicValue,
  type PackedLogicValue,
} from "@signal-foundry/core";
import { PACKED_RAM_MAX_ADDRESS_WIDTH, PACKED_RAM_MAX_MEMORY_BITS } from "./packedState";

const LOCAL_ID = /^[A-Za-z_][A-Za-z0-9_-]*$/;
const BINARY_OPS = ["and", "or", "xor", "add", "sub", "equal", "unsigned-less-than"] as const;
const SHIFT_DIRECTIONS = ["left", "right", "arithmetic-right"] as const;

type BinaryOp = (typeof BINARY_OPS)[number];
type ShiftDirection = (typeof SHIFT_DIRECTIONS)[number];
type JsonRecord = Record<string, unknown>;

export type PackedNodeV2 = Readonly<{ id: string; width: number }>;
export type PackedPortV2 = Readonly<{ node: string; direction: "input" | "output" | "inout" }>;
type DelayedGate = Readonly<{ id: string; delayPs?: number }>;

type InputPortsV2 = Readonly<{ output: string }>;
type UnaryPortsV2 = Readonly<{ input: string; output: string }>;
type BinaryPortsV2 = Readonly<{ left: string; right: string; output: string }>;
type MuxPortsV2 = Readonly<{ whenZero: string; whenOne: string; select: string; output: string }>;
type DecoderPortsV2 = Readonly<{ input: string; output: string }>;
type ConcatPortsV2 = Readonly<{ inputs: readonly string[]; output: string }>;
type SlicePortsV2 = Readonly<{ input: string; output: string }>;
type SplitPortsV2 = Readonly<{ input: string; outputs: readonly string[] }>;
type ShiftPortsV2 = Readonly<{ value: string; amount: string; output: string }>;
type ResolvePortsV2 = Readonly<{ inputs: readonly string[]; output: string }>;
type RegisterPortsV2 = Readonly<{ data: string; clock: string; reset: string; output: string }>;
type CounterPortsV2 = Readonly<{ clock: string; reset: string; enable: string; output: string }>;
type RamPortsV2 = Readonly<{
  address: string;
  writeData: string;
  writeEnable: string;
  clock: string;
  readData: string;
}>;

/** Canonical hierarchical gate shape. Ports are named and configs are explicit. */
export type PackedGateSpecV2 =
  | Readonly<{
      id: string;
      kind: "input";
      ports: InputPortsV2;
      config: Readonly<{ value: PackedLogicValue }>;
    }>
  | Readonly<{ id: string; kind: "unary"; op: "not"; ports: UnaryPortsV2; delayPs?: number }>
  | Readonly<{ id: string; kind: "binary"; op: BinaryOp; ports: BinaryPortsV2; delayPs?: number }>
  | Readonly<{ id: string; kind: "mux"; ports: MuxPortsV2; delayPs?: number }>
  | Readonly<{ id: string; kind: "decoder"; ports: DecoderPortsV2; delayPs?: number }>
  | Readonly<{ id: string; kind: "concat"; ports: ConcatPortsV2; delayPs?: number }>
  | Readonly<{
      id: string;
      kind: "slice";
      ports: SlicePortsV2;
      config: Readonly<{ msb: number; lsb: number }>;
      delayPs?: number;
    }>
  | Readonly<{ id: string; kind: "split"; ports: SplitPortsV2; delayPs?: number }>
  | Readonly<{
      id: string;
      kind: "shift";
      direction: ShiftDirection;
      ports: ShiftPortsV2;
      delayPs?: number;
    }>
  | Readonly<{ id: string; kind: "resolve"; ports: ResolvePortsV2; delayPs?: number }>
  | Readonly<{
      id: string;
      kind: "register";
      ports: RegisterPortsV2;
      config?: Readonly<{ initial?: PackedLogicValue }>;
    }>
  | Readonly<{
      id: string;
      kind: "counter";
      ports: CounterPortsV2;
      config?: Readonly<{ initial?: PackedLogicValue }>;
    }>
  | Readonly<{
      id: string;
      kind: "ram";
      ports: RamPortsV2;
      config: Readonly<{
        addressWidth: number;
        dataWidth: number;
        initial?: readonly PackedLogicValue[];
      }>;
    }>;

export type PackedGateV2 =
  | Readonly<{ id: string; kind: "input"; output: string; value: PackedLogicValue }>
  | (DelayedGate & Readonly<{ kind: "unary"; op: "not"; input: string; output: string }>)
  | (DelayedGate &
      Readonly<{ kind: "binary"; op: BinaryOp; left: string; right: string; output: string }>)
  | (DelayedGate &
      Readonly<{ kind: "mux"; whenZero: string; whenOne: string; select: string; output: string }>)
  | (DelayedGate & Readonly<{ kind: "decoder"; input: string; output: string }>)
  | (DelayedGate & Readonly<{ kind: "concat"; inputs: readonly string[]; output: string }>)
  | (DelayedGate &
      Readonly<{ kind: "slice"; input: string; output: string; msb: number; lsb: number }>)
  | (DelayedGate & Readonly<{ kind: "split"; input: string; outputs: readonly string[] }>)
  | (DelayedGate &
      Readonly<{
        kind: "shift";
        value: string;
        amount: string;
        output: string;
        direction: ShiftDirection;
      }>)
  | (DelayedGate & Readonly<{ kind: "resolve"; inputs: readonly string[]; output: string }>)
  | Readonly<{
      id: string;
      kind: "register";
      data: string;
      clock: string;
      reset: string;
      output: string;
      initial?: PackedLogicValue;
    }>
  | Readonly<{
      id: string;
      kind: "counter";
      clock: string;
      reset: string;
      enable: string;
      output: string;
      initial?: PackedLogicValue;
    }>
  | Readonly<{
      id: string;
      kind: "ram";
      address: string;
      writeData: string;
      writeEnable: string;
      clock: string;
      readData: string;
      addressWidth: number;
      dataWidth: number;
      initial?: readonly PackedLogicValue[];
    }>;

export type PackedInstanceV2 = Readonly<{
  id: string;
  module: string;
  connections: Readonly<Record<string, string>>;
}>;
export type PackedModuleV2 = Readonly<{
  nodes: readonly PackedNodeV2[];
  ports?: Readonly<Record<string, PackedPortV2>>;
  gates: readonly PackedGateSpecV2[];
  instances?: readonly PackedInstanceV2[];
}>;
export type HierarchicalPackedNetlistV2 = Readonly<{
  version: "packed-netlist-v2";
  top: string;
  modules: Readonly<Record<string, PackedModuleV2>>;
}>;
type NormalizedPackedModuleV2 = Omit<PackedModuleV2, "gates"> & { gates: readonly PackedGateV2[] };
type NormalizedHierarchicalPackedNetlistV2 = Omit<HierarchicalPackedNetlistV2, "modules"> & {
  modules: Readonly<Record<string, NormalizedPackedModuleV2>>;
};
export type PackedSourceRefV2 = Readonly<{ module: string; instancePath: string; localId: string }>;
export type FlatPackedNetlistV2 = Readonly<{
  version: "flat-packed-netlist-v2";
  nodes: readonly PackedNodeV2[];
  gates: readonly PackedGateV2[];
  sourceMap: Readonly<{
    gates: Readonly<Record<string, PackedSourceRefV2>>;
    nodes: Readonly<Record<string, readonly PackedSourceRefV2[]>>;
  }>;
}>;

function record(input: unknown, label: string): JsonRecord {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error(`${label} must be an object`);
  return input as JsonRecord;
}

function exactKeys(input: JsonRecord, allowed: readonly string[], label: string): void {
  const unexpected = Object.keys(input).find((key) => !allowed.includes(key));
  if (unexpected) throw new Error(`${label} has unknown field: ${unexpected}`);
}

function localId(input: unknown, label: string): string {
  if (typeof input !== "string" || !LOCAL_ID.test(input)) {
    throw new Error(`${label} must match ${LOCAL_ID.source}`);
  }
  return input;
}

function positiveWidth(input: unknown, label: string): number {
  if (
    !Number.isSafeInteger(input) ||
    (input as number) < 1 ||
    (input as number) > PACKED_LOGIC_MAX_WIDTH
  ) {
    throw new Error(`${label} must be between 1 and ${PACKED_LOGIC_MAX_WIDTH}`);
  }
  return input as number;
}

function nonNegativeInteger(input: unknown, label: string): number {
  if (!Number.isSafeInteger(input) || (input as number) < 0)
    throw new Error(`${label} must be a non-negative integer`);
  return input as number;
}

function nodeId(input: unknown, label: string): string {
  return localId(input, label);
}

function nodeIds(input: unknown, label: string): readonly string[] {
  if (!Array.isArray(input) || input.length === 0)
    throw new Error(`${label} must be a non-empty array`);
  return input.map((value, index) => nodeId(value, `${label}[${index}]`));
}

function packed(input: unknown, label: string): PackedLogicValue {
  const value = record(input, label);
  exactKeys(value, ["width", "bits"], label);
  return parsePackedLogicValue(value);
}

function optionalDelay(input: JsonRecord, label: string): Pick<DelayedGate, "delayPs"> {
  return input.delayPs === undefined
    ? {}
    : { delayPs: nonNegativeInteger(input.delayPs, `${label}.delayPs`) };
}

function parseGate(input: unknown, label: string): PackedGateV2 {
  const gate = record(input, label);
  const id = localId(gate.id, `${label}.id`);
  const gatePorts = () => record(gate.ports, `${label}.ports`);
  if (gate.kind === "input") {
    exactKeys(gate, ["id", "kind", "ports", "config"], label);
    const ports = gatePorts();
    exactKeys(ports, ["output"], `${label}.ports`);
    const config = record(gate.config, `${label}.config`);
    exactKeys(config, ["value"], `${label}.config`);
    return {
      id,
      kind: "input",
      output: nodeId(ports.output, `${label}.ports.output`),
      value: packed(config.value, `${label}.config.value`),
    };
  }
  if (gate.kind === "unary") {
    exactKeys(gate, ["id", "kind", "op", "ports", "delayPs"], label);
    if (gate.op !== "not") throw new Error(`${label}.op is unsupported`);
    const ports = gatePorts();
    exactKeys(ports, ["input", "output"], `${label}.ports`);
    return {
      id,
      kind: "unary",
      op: "not",
      input: nodeId(ports.input, `${label}.ports.input`),
      output: nodeId(ports.output, `${label}.ports.output`),
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "binary") {
    exactKeys(gate, ["id", "kind", "op", "ports", "delayPs"], label);
    if (!(BINARY_OPS as readonly unknown[]).includes(gate.op))
      throw new Error(`${label}.op is unsupported`);
    const ports = gatePorts();
    exactKeys(ports, ["left", "right", "output"], `${label}.ports`);
    return {
      id,
      kind: "binary",
      op: gate.op as BinaryOp,
      left: nodeId(ports.left, `${label}.ports.left`),
      right: nodeId(ports.right, `${label}.ports.right`),
      output: nodeId(ports.output, `${label}.ports.output`),
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "mux") {
    exactKeys(gate, ["id", "kind", "ports", "delayPs"], label);
    const ports = gatePorts();
    exactKeys(ports, ["whenZero", "whenOne", "select", "output"], `${label}.ports`);
    return {
      id,
      kind: "mux",
      whenZero: nodeId(ports.whenZero, `${label}.ports.whenZero`),
      whenOne: nodeId(ports.whenOne, `${label}.ports.whenOne`),
      select: nodeId(ports.select, `${label}.ports.select`),
      output: nodeId(ports.output, `${label}.ports.output`),
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "decoder") {
    exactKeys(gate, ["id", "kind", "ports", "delayPs"], label);
    const ports = gatePorts();
    exactKeys(ports, ["input", "output"], `${label}.ports`);
    return {
      id,
      kind: "decoder",
      input: nodeId(ports.input, `${label}.ports.input`),
      output: nodeId(ports.output, `${label}.ports.output`),
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "concat") {
    exactKeys(gate, ["id", "kind", "ports", "delayPs"], label);
    const ports = gatePorts();
    exactKeys(ports, ["inputs", "output"], `${label}.ports`);
    return {
      id,
      kind: "concat",
      inputs: nodeIds(ports.inputs, `${label}.ports.inputs`),
      output: nodeId(ports.output, `${label}.ports.output`),
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "slice") {
    exactKeys(gate, ["id", "kind", "ports", "config", "delayPs"], label);
    const ports = gatePorts();
    exactKeys(ports, ["input", "output"], `${label}.ports`);
    const config = record(gate.config, `${label}.config`);
    exactKeys(config, ["msb", "lsb"], `${label}.config`);
    return {
      id,
      kind: "slice",
      input: nodeId(ports.input, `${label}.ports.input`),
      output: nodeId(ports.output, `${label}.ports.output`),
      msb: nonNegativeInteger(config.msb, `${label}.config.msb`),
      lsb: nonNegativeInteger(config.lsb, `${label}.config.lsb`),
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "split") {
    exactKeys(gate, ["id", "kind", "ports", "delayPs"], label);
    const ports = gatePorts();
    exactKeys(ports, ["input", "outputs"], `${label}.ports`);
    return {
      id,
      kind: "split",
      input: nodeId(ports.input, `${label}.ports.input`),
      outputs: nodeIds(ports.outputs, `${label}.ports.outputs`),
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "shift") {
    exactKeys(gate, ["id", "kind", "direction", "ports", "delayPs"], label);
    if (!(SHIFT_DIRECTIONS as readonly unknown[]).includes(gate.direction))
      throw new Error(`${label}.direction is unsupported`);
    const ports = gatePorts();
    exactKeys(ports, ["value", "amount", "output"], `${label}.ports`);
    return {
      id,
      kind: "shift",
      value: nodeId(ports.value, `${label}.ports.value`),
      amount: nodeId(ports.amount, `${label}.ports.amount`),
      output: nodeId(ports.output, `${label}.ports.output`),
      direction: gate.direction as ShiftDirection,
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "resolve") {
    exactKeys(gate, ["id", "kind", "ports", "delayPs"], label);
    const ports = gatePorts();
    exactKeys(ports, ["inputs", "output"], `${label}.ports`);
    return {
      id,
      kind: "resolve",
      inputs: nodeIds(ports.inputs, `${label}.ports.inputs`),
      output: nodeId(ports.output, `${label}.ports.output`),
      ...optionalDelay(gate, label),
    };
  }
  if (gate.kind === "register") {
    exactKeys(gate, ["id", "kind", "ports", "config"], label);
    const ports = gatePorts();
    exactKeys(ports, ["data", "clock", "reset", "output"], `${label}.ports`);
    const config = gate.config === undefined ? {} : record(gate.config, `${label}.config`);
    exactKeys(config, ["initial"], `${label}.config`);
    return {
      id,
      kind: "register",
      data: nodeId(ports.data, `${label}.ports.data`),
      clock: nodeId(ports.clock, `${label}.ports.clock`),
      reset: nodeId(ports.reset, `${label}.ports.reset`),
      output: nodeId(ports.output, `${label}.ports.output`),
      ...(config.initial === undefined
        ? {}
        : { initial: packed(config.initial, `${label}.config.initial`) }),
    };
  }
  if (gate.kind === "counter") {
    exactKeys(gate, ["id", "kind", "ports", "config"], label);
    const ports = gatePorts();
    exactKeys(ports, ["clock", "reset", "enable", "output"], `${label}.ports`);
    const config = gate.config === undefined ? {} : record(gate.config, `${label}.config`);
    exactKeys(config, ["initial"], `${label}.config`);
    return {
      id,
      kind: "counter",
      clock: nodeId(ports.clock, `${label}.ports.clock`),
      reset: nodeId(ports.reset, `${label}.ports.reset`),
      enable: nodeId(ports.enable, `${label}.ports.enable`),
      output: nodeId(ports.output, `${label}.ports.output`),
      ...(config.initial === undefined
        ? {}
        : { initial: packed(config.initial, `${label}.config.initial`) }),
    };
  }
  if (gate.kind === "ram") {
    exactKeys(gate, ["id", "kind", "ports", "config"], label);
    const ports = gatePorts();
    exactKeys(
      ports,
      ["address", "writeData", "writeEnable", "clock", "readData"],
      `${label}.ports`,
    );
    const config = record(gate.config, `${label}.config`);
    exactKeys(config, ["addressWidth", "dataWidth", "initial"], `${label}.config`);
    const addressWidth = positiveWidth(config.addressWidth, `${label}.config.addressWidth`);
    const dataWidth = positiveWidth(config.dataWidth, `${label}.config.dataWidth`);
    if (addressWidth > PACKED_RAM_MAX_ADDRESS_WIDTH)
      throw new Error(`${label}.addressWidth exceeds ${PACKED_RAM_MAX_ADDRESS_WIDTH}`);
    const cells = 2 ** addressWidth;
    if (cells * dataWidth > PACKED_RAM_MAX_MEMORY_BITS)
      throw new Error(`${label} exceeds ${PACKED_RAM_MAX_MEMORY_BITS} memory bits`);
    let initial: readonly PackedLogicValue[] | undefined;
    if (config.initial !== undefined) {
      if (!Array.isArray(config.initial) || config.initial.length !== cells)
        throw new Error(`${label}.config.initial must contain ${cells} cells`);
      initial = config.initial.map((value, index) =>
        packed(value, `${label}.config.initial[${index}]`),
      );
    }
    return {
      id,
      kind: "ram",
      address: nodeId(ports.address, `${label}.ports.address`),
      writeData: nodeId(ports.writeData, `${label}.ports.writeData`),
      writeEnable: nodeId(ports.writeEnable, `${label}.ports.writeEnable`),
      clock: nodeId(ports.clock, `${label}.ports.clock`),
      readData: nodeId(ports.readData, `${label}.ports.readData`),
      addressWidth,
      dataWidth,
      ...(initial ? { initial } : {}),
    };
  }
  throw new Error(`${label}.kind is unsupported`);
}

function parseModule(input: unknown, moduleName: string): NormalizedPackedModuleV2 {
  const module = record(input, `modules.${moduleName}`);
  exactKeys(module, ["nodes", "ports", "gates", "instances"], `modules.${moduleName}`);
  if (!Array.isArray(module.nodes) || !Array.isArray(module.gates))
    throw new Error(`modules.${moduleName} requires nodes and gates arrays`);
  const nodes = module.nodes.map((input, index) => {
    const node = record(input, `modules.${moduleName}.nodes[${index}]`);
    exactKeys(node, ["id", "width"], `modules.${moduleName}.nodes[${index}]`);
    return {
      id: nodeId(node.id, `modules.${moduleName}.nodes[${index}].id`),
      width: positiveWidth(node.width, `modules.${moduleName}.nodes[${index}].width`),
    };
  });
  if (new Set(nodes.map((node) => node.id)).size !== nodes.length)
    throw new Error(`duplicate node in ${moduleName}`);
  const portsInput =
    module.ports === undefined ? {} : record(module.ports, `modules.${moduleName}.ports`);
  const ports: Record<string, PackedPortV2> = {};
  for (const [rawId, input] of Object.entries(portsInput)) {
    const id = localId(rawId, `modules.${moduleName}.ports key`);
    const port = record(input, `modules.${moduleName}.ports.${id}`);
    exactKeys(port, ["node", "direction"], `modules.${moduleName}.ports.${id}`);
    if (!(["input", "output", "inout"] as unknown[]).includes(port.direction))
      throw new Error(`modules.${moduleName}.ports.${id}.direction is invalid`);
    ports[id] = {
      node: nodeId(port.node, `modules.${moduleName}.ports.${id}.node`),
      direction: port.direction as PackedPortV2["direction"],
    };
  }
  const gates = module.gates.map((gate, index) =>
    parseGate(gate, `modules.${moduleName}.gates[${index}]`),
  );
  let instances: PackedInstanceV2[] = [];
  if (module.instances !== undefined) {
    if (!Array.isArray(module.instances))
      throw new Error(`modules.${moduleName}.instances must be an array`);
    instances = module.instances.map((input, index) => {
      const instance = record(input, `modules.${moduleName}.instances[${index}]`);
      exactKeys(
        instance,
        ["id", "module", "connections"],
        `modules.${moduleName}.instances[${index}]`,
      );
      const connectionsInput = record(
        instance.connections,
        `modules.${moduleName}.instances[${index}].connections`,
      );
      const connections: Record<string, string> = {};
      for (const [port, node] of Object.entries(connectionsInput))
        connections[localId(port, `modules.${moduleName}.instances[${index}].connections key`)] =
          nodeId(node, `modules.${moduleName}.instances[${index}].connections.${port}`);
      return {
        id: localId(instance.id, `modules.${moduleName}.instances[${index}].id`),
        module: localId(instance.module, `modules.${moduleName}.instances[${index}].module`),
        connections,
      };
    });
  }
  return {
    nodes,
    ...(Object.keys(ports).length ? { ports } : {}),
    gates,
    ...(instances.length ? { instances } : {}),
  };
}

export function parseHierarchicalPackedNetlistV2(
  input: unknown,
): NormalizedHierarchicalPackedNetlistV2 {
  const ir = record(input, "packed netlist");
  exactKeys(ir, ["version", "top", "modules"], "packed netlist");
  if (ir.version !== "packed-netlist-v2") throw new Error("packed netlist version is invalid");
  const top = localId(ir.top, "packed netlist top");
  const modulesInput = record(ir.modules, "packed netlist modules");
  if (Object.keys(modulesInput).length === 0)
    throw new Error("packed netlist modules must not be empty");
  const modules: Record<string, NormalizedPackedModuleV2> = {};
  for (const [rawName, module] of Object.entries(modulesInput)) {
    const name = localId(rawName, "packed module name");
    modules[name] = parseModule(module, name);
  }
  if (!modules[top]) throw new Error("invalid packed hierarchy root");
  validateHierarchy(modules);
  return { version: "packed-netlist-v2", top, modules };
}

function gateNodeIds(gate: PackedGateV2): readonly string[] {
  switch (gate.kind) {
    case "input":
      return [gate.output];
    case "unary":
    case "decoder":
    case "slice":
      return [gate.input, gate.output];
    case "binary":
      return [gate.left, gate.right, gate.output];
    case "mux":
      return [gate.whenZero, gate.whenOne, gate.select, gate.output];
    case "concat":
    case "resolve":
      return [...gate.inputs, gate.output];
    case "split":
      return [gate.input, ...gate.outputs];
    case "shift":
      return [gate.value, gate.amount, gate.output];
    case "register":
      return [gate.data, gate.clock, gate.reset, gate.output];
    case "counter":
      return [gate.clock, gate.reset, gate.enable, gate.output];
    case "ram":
      return [gate.address, gate.writeData, gate.writeEnable, gate.clock, gate.readData];
  }
}

function validateGate(
  gate: PackedGateV2,
  widths: ReadonlyMap<string, number>,
  label: string,
): void {
  for (const id of gateNodeIds(gate))
    if (!widths.has(id)) throw new Error(`undeclared packed gate node: ${label}.${id}`);
  const width = (id: string) => widths.get(id)!;
  const requireWidth = (id: string, expected: number, role: string) => {
    if (width(id) !== expected)
      throw new Error(`${label}.${role} width must be ${expected}, received ${width(id)}`);
  };
  const requireControl = (id: string, role: string) => requireWidth(id, 1, role);
  if (gate.kind === "input") requireWidth(gate.output, gate.value.width, "output");
  if (gate.kind === "unary") requireWidth(gate.output, width(gate.input), "output");
  if (gate.kind === "binary") {
    requireWidth(gate.right, width(gate.left), "right");
    requireWidth(
      gate.output,
      gate.op === "equal" || gate.op === "unsigned-less-than" ? 1 : width(gate.left),
      "output",
    );
  }
  if (gate.kind === "mux") {
    requireWidth(gate.whenOne, width(gate.whenZero), "whenOne");
    requireControl(gate.select, "select");
    requireWidth(gate.output, width(gate.whenZero), "output");
  }
  if (gate.kind === "decoder") {
    if (width(gate.input) > 12) throw new Error(`${label}.input width exceeds 12`);
    requireWidth(gate.output, 2 ** width(gate.input), "output");
  }
  if (gate.kind === "concat")
    requireWidth(
      gate.output,
      gate.inputs.reduce((sum, id) => sum + width(id), 0),
      "output",
    );
  if (gate.kind === "slice") {
    if (gate.msb < gate.lsb || gate.msb >= width(gate.input))
      throw new Error(`${label} has invalid slice bounds`);
    requireWidth(gate.output, gate.msb - gate.lsb + 1, "output");
  }
  if (gate.kind === "split") {
    if (new Set(gate.outputs).size !== gate.outputs.length)
      throw new Error(`${label}.outputs must be unique`);
    const outputWidth = gate.outputs.reduce((sum, id) => sum + width(id), 0);
    if (outputWidth !== width(gate.input))
      throw new Error(`${label}.outputs width must equal input width`);
  }
  if (gate.kind === "shift") requireWidth(gate.output, width(gate.value), "output");
  if (gate.kind === "resolve") {
    for (const id of gate.inputs) requireWidth(id, width(gate.output), "input");
  }
  if (gate.kind === "register") {
    requireWidth(gate.output, width(gate.data), "output");
    requireControl(gate.clock, "clock");
    requireControl(gate.reset, "reset");
    if (gate.initial) requireWidth(gate.output, gate.initial.width, "initial");
  }
  if (gate.kind === "counter") {
    requireControl(gate.clock, "clock");
    requireControl(gate.reset, "reset");
    requireControl(gate.enable, "enable");
    if (gate.initial) requireWidth(gate.output, gate.initial.width, "initial");
  }
  if (gate.kind === "ram") {
    requireWidth(gate.address, gate.addressWidth, "address");
    requireWidth(gate.writeData, gate.dataWidth, "writeData");
    requireWidth(gate.readData, gate.dataWidth, "readData");
    requireControl(gate.writeEnable, "writeEnable");
    requireControl(gate.clock, "clock");
    if (gate.initial?.some((cell) => cell.width !== gate.dataWidth))
      throw new Error(`${label}.initial cell width must be ${gate.dataWidth}`);
  }
}

function validateHierarchy(modules: Readonly<Record<string, NormalizedPackedModuleV2>>): void {
  for (const [moduleName, module] of Object.entries(modules)) {
    const widths = new Map(module.nodes.map((node) => [node.id, node.width]));
    for (const [portId, port] of Object.entries(module.ports ?? {}))
      if (!widths.has(port.node))
        throw new Error(`undeclared packed port node: ${moduleName}.${portId}`);
    const gateIds = new Set<string>();
    for (const gate of module.gates) {
      if (gateIds.has(gate.id)) throw new Error(`duplicate packed gate: ${moduleName}/${gate.id}`);
      gateIds.add(gate.id);
      validateGate(gate, widths, `${moduleName}/${gate.id}`);
    }
  }
  for (const [moduleName, module] of Object.entries(modules)) {
    const widths = new Map(module.nodes.map((node) => [node.id, node.width]));
    const instanceIds = new Set<string>();
    for (const instance of module.instances ?? []) {
      if (instanceIds.has(instance.id))
        throw new Error(`duplicate packed instance: ${moduleName}/${instance.id}`);
      instanceIds.add(instance.id);
      const child = modules[instance.module];
      if (!child) throw new Error(`unknown packed module: ${instance.module}`);
      const required = Object.keys(child.ports ?? {}).sort();
      const supplied = Object.keys(instance.connections).sort();
      if (
        required.length !== supplied.length ||
        required.some((id, index) => id !== supplied[index])
      )
        throw new Error(`packed connection set mismatch: ${moduleName}/${instance.id}`);
      const childWidths = new Map(child.nodes.map((node) => [node.id, node.width]));
      for (const [portId, port] of Object.entries(child.ports ?? {})) {
        const localNode = instance.connections[portId]!;
        if (!widths.has(localNode))
          throw new Error(`missing packed connection node: ${moduleName}/${instance.id}.${portId}`);
        if (widths.get(localNode) !== childWidths.get(port.node))
          throw new Error(`packed port width mismatch: ${moduleName}/${instance.id}.${portId}`);
      }
    }
  }
  const active = new Set<string>();
  const visited = new Set<string>();
  const visit = (moduleName: string): void => {
    if (active.has(moduleName)) throw new Error(`recursive packed module: ${moduleName}`);
    if (visited.has(moduleName)) return;
    active.add(moduleName);
    for (const instance of modules[moduleName]!.instances ?? []) visit(instance.module);
    active.delete(moduleName);
    visited.add(moduleName);
  };
  for (const moduleName of Object.keys(modules)) visit(moduleName);
}

function mapGateNodes(
  gate: PackedGateV2,
  resolve: (id: string) => string,
  id: string,
): PackedGateV2 {
  switch (gate.kind) {
    case "input":
      return { ...gate, id, output: resolve(gate.output) };
    case "unary":
    case "decoder":
    case "slice":
      return { ...gate, id, input: resolve(gate.input), output: resolve(gate.output) };
    case "binary":
      return {
        ...gate,
        id,
        left: resolve(gate.left),
        right: resolve(gate.right),
        output: resolve(gate.output),
      };
    case "mux":
      return {
        ...gate,
        id,
        whenZero: resolve(gate.whenZero),
        whenOne: resolve(gate.whenOne),
        select: resolve(gate.select),
        output: resolve(gate.output),
      };
    case "concat":
    case "resolve":
      return { ...gate, id, inputs: gate.inputs.map(resolve), output: resolve(gate.output) };
    case "split":
      return { ...gate, id, input: resolve(gate.input), outputs: gate.outputs.map(resolve) };
    case "shift":
      return {
        ...gate,
        id,
        value: resolve(gate.value),
        amount: resolve(gate.amount),
        output: resolve(gate.output),
      };
    case "register":
      return {
        ...gate,
        id,
        data: resolve(gate.data),
        clock: resolve(gate.clock),
        reset: resolve(gate.reset),
        output: resolve(gate.output),
      };
    case "counter":
      return {
        ...gate,
        id,
        clock: resolve(gate.clock),
        reset: resolve(gate.reset),
        enable: resolve(gate.enable),
        output: resolve(gate.output),
      };
    case "ram":
      return {
        ...gate,
        id,
        address: resolve(gate.address),
        writeData: resolve(gate.writeData),
        writeEnable: resolve(gate.writeEnable),
        clock: resolve(gate.clock),
        readData: resolve(gate.readData),
      };
  }
}

export function elaboratePackedNetlistV2(
  input: HierarchicalPackedNetlistV2 | unknown,
): FlatPackedNetlistV2 {
  const ir = parseHierarchicalPackedNetlistV2(input);
  const nodes = new Map<string, number>();
  const gates: PackedGateV2[] = [];
  const gateSources: Record<string, PackedSourceRefV2> = {};
  const nodeSources = new Map<string, PackedSourceRefV2[]>();
  const active = new Set<string>();
  function visit(
    moduleName: string,
    path: string,
    external: Readonly<Record<string, string>>,
  ): void {
    if (active.has(moduleName)) throw new Error(`recursive packed module: ${moduleName}`);
    const module = ir.modules[moduleName]!;
    active.add(moduleName);
    const mapped = new Map<string, string>();
    for (const [portId, port] of Object.entries(module.ports ?? {})) {
      const target = external[portId];
      const prior = mapped.get(port.node);
      if (target !== undefined && prior !== undefined && prior !== target) {
        throw new Error(`conflicting packed port aliases: ${path}.${portId}`);
      }
      if (target !== undefined) mapped.set(port.node, target);
      else if (path !== ir.top) throw new Error(`unconnected port: ${path}.${portId}`);
    }
    const resolve = (id: string) => mapped.get(id) ?? `${path}.${id}`;
    for (const node of module.nodes) {
      const id = resolve(node.id);
      const prior = nodes.get(id);
      if (prior !== undefined && prior !== node.width)
        throw new Error(`packed port width mismatch: ${id}`);
      nodes.set(id, node.width);
      const refs = nodeSources.get(id) ?? [];
      refs.push({ module: moduleName, instancePath: path, localId: node.id });
      nodeSources.set(id, refs);
    }
    for (const gate of module.gates) {
      const id = `${path}/${gate.id}`;
      gates.push(mapGateNodes(gate, resolve, id));
      gateSources[id] = { module: moduleName, instancePath: path, localId: gate.id };
    }
    for (const instance of module.instances ?? []) {
      const child = ir.modules[instance.module]!;
      const connections: Record<string, string> = {};
      for (const portId of Object.keys(child.ports ?? {}))
        connections[portId] = resolve(instance.connections[portId]!);
      visit(instance.module, `${path}/${instance.id}`, connections);
    }
    active.delete(moduleName);
  }
  visit(ir.top, ir.top, {});
  return {
    version: "flat-packed-netlist-v2",
    nodes: [...nodes]
      .map(([id, width]) => ({ id, width }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    gates,
    sourceMap: {
      gates: gateSources,
      nodes: Object.fromEntries([...nodeSources].map(([id, refs]) => [id, refs])),
    },
  };
}
