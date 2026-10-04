import initWasm, {
  PackedSimEngine,
  PackedTimedSimEngine,
  SimEngine,
  simulationCapabilitiesJson,
  simulationCapabilitiesV2Json,
} from "../pkg/simulator_wasm.js";
import type {
  HierarchicalPackedNetlistV2,
  Logic,
  Netlist,
  PackedStepResultV2,
  PackedTimedStepResultV2,
  StepResult,
} from "@signal-foundry/simulator-js";
import type { PackedLogicValue } from "@signal-foundry/core";

export type SimulationCapabilitiesV1 = {
  contract: "SimulationContractV1";
  signalModel: "scalar-four-state";
  irVersion: "flat-netlist-v1";
  gateKinds: string[];
  actions: ("setInput" | "settle" | "settleTimed")[];
  fourState: true;
  timing: "transport-delay-v1";
};

export type WasmBackend = {
  available: boolean;
  engine: "js-fallback" | "wasm";
  capabilities?: SimulationCapabilitiesV1;
  packedCapabilities?: SimulationCapabilitiesV2;
  reason?: string;
};

export type SimulationCapabilitiesV2 = {
  contract: "SimulationContractV2";
  profiles: ["packed-netlist-v1"];
  signalModel: "packed-four-state";
  bitOrder: "msb-first";
  widthPolicy: "exact";
  maxWidth: 4096;
  maxMemoryBits: 1_048_576;
  timing: "transport";
  hierarchy: true;
  provenance: true;
  sequential: true;
  memory: true;
  explanation: false;
  gateKinds: (
    | "input"
    | "unary"
    | "binary"
    | "mux"
    | "decoder"
    | "concat"
    | "slice"
    | "split"
    | "shift"
    | "resolve"
    | "register"
    | "counter"
    | "ram"
  )[];
  binaryOps: ("and" | "or" | "xor" | "add" | "sub" | "equal" | "unsigned-less-than")[];
  actions: ("setInput" | "settle" | "scheduleInput" | "settleTimed")[];
};

export type SimulatorEngine = {
  setInput: (gateId: string, value: Logic) => void;
  settle: () => StepResult;
  settleTimed: () => StepResult;
  explainNode: (node: string) => NodeExplanation;
  dispose: () => void;
};

/** Causal why payload (mirrors JsEngine's NodeExplanation, camelCase JSON from wasm). */
export type NodeExplanation = {
  summary: string;
  value: Logic;
  node: string;
  drivers: {
    gateId: string;
    kind: string;
    contribution: Logic;
    drive: Logic;
    /** Fan-in nets for causal walk. */
    inputs: { node: string; value: Logic }[];
  }[];
  fanoutGateIds: string[];
};

let ready: Promise<{ scalar: SimulationCapabilitiesV1; packed: SimulationCapabilitiesV2 }> | null =
  null;
let capabilities: SimulationCapabilitiesV1 | null = null;
let packedCapabilities: SimulationCapabilitiesV2 | null = null;

async function wasmSource(): Promise<ArrayBuffer | URL> {
  const wasmUrl = new URL("../pkg/simulator_wasm_bg.wasm", import.meta.url);
  const nodeProcess = (globalThis as { process?: { versions?: { node?: string } } }).process;
  if (nodeProcess?.versions?.node) {
    const fsModule = "node:fs/promises";
    const urlModule = "node:url";
    const { readFile } = await import(/* @vite-ignore */ fsModule);
    const { fileURLToPath } = await import(/* @vite-ignore */ urlModule);
    const buffer = await readFile(fileURLToPath(wasmUrl));
    return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  }
  return wasmUrl;
}

export async function tryLoadWasm(): Promise<WasmBackend> {
  try {
    ready ??= (async () => {
      await initWasm({ module_or_path: await wasmSource() });
      const scalar = JSON.parse(simulationCapabilitiesJson()) as SimulationCapabilitiesV1;
      const packed = JSON.parse(simulationCapabilitiesV2Json()) as SimulationCapabilitiesV2;
      if (scalar.contract !== "SimulationContractV1" || scalar.signalModel !== "scalar-four-state")
        throw new Error("unsupported WASM simulation contract");
      if (
        packed.contract !== "SimulationContractV2" ||
        packed.signalModel !== "packed-four-state" ||
        !packed.profiles.includes("packed-netlist-v1") ||
        packed.timing !== "transport"
      )
        throw new Error("unsupported packed WASM simulation contract");
      capabilities = scalar;
      packedCapabilities = packed;
      return { scalar, packed };
    })();
    const loaded = await ready;
    return {
      available: true,
      engine: "wasm",
      capabilities: loaded.scalar,
      packedCapabilities: loaded.packed,
    };
  } catch (error) {
    ready = null;
    capabilities = null;
    packedCapabilities = null;
    return {
      available: false,
      engine: "js-fallback",
      reason: error instanceof Error ? error.message : "WASM initialization failed",
    };
  }
}

export type PackedSimulatorEngine = {
  setInput: (gateId: string, value: PackedLogicValue) => void;
  settle: () => PackedStepResultV2;
  dispose: () => void;
};

export type PackedTimedSimulatorEngine = {
  scheduleInput: (gateId: string, value: PackedLogicValue, timePs: number) => void;
  settleTimed: () => PackedTimedStepResultV2;
  dispose: () => void;
};

export function supportsWasmPackedNetlist(): boolean {
  return packedCapabilities?.profiles.includes("packed-netlist-v1") === true;
}

export function createPackedWasmEngine(
  netlist: HierarchicalPackedNetlistV2,
): PackedSimulatorEngine | null {
  if (!supportsWasmPackedNetlist()) return null;
  const engine = PackedSimEngine.fromNetlistJson(JSON.stringify(netlist));
  return {
    setInput: (gateId, value) => engine.setInputJson(gateId, JSON.stringify(value)),
    settle: () => JSON.parse(engine.settleJson()) as PackedStepResultV2,
    dispose: () => engine.free(),
  };
}

export function createPackedTimedWasmEngine(
  netlist: HierarchicalPackedNetlistV2,
  defaultDelayPs = 100,
): PackedTimedSimulatorEngine | null {
  if (!supportsWasmPackedNetlist() || packedCapabilities?.timing !== "transport") return null;
  if (!Number.isSafeInteger(defaultDelayPs) || defaultDelayPs < 0)
    throw new Error("default delay must be a non-negative safe integer");
  const engine = PackedTimedSimEngine.fromNetlistJson(
    JSON.stringify(netlist),
    BigInt(defaultDelayPs),
  );
  return {
    scheduleInput: (gateId, value, timePs) => {
      if (!Number.isSafeInteger(timePs) || timePs < 0)
        throw new Error("input time must be a non-negative safe integer");
      engine.scheduleInputJson(gateId, JSON.stringify(value), BigInt(timePs));
    },
    settleTimed: () => JSON.parse(engine.settleTimedJson()) as PackedTimedStepResultV2,
    dispose: () => engine.free(),
  };
}

export function supportsWasmNetlist(netlist: Netlist): boolean {
  if (!capabilities) return false;
  const supported = new Set(capabilities.gateKinds);
  return netlist.gates.every((gate) => supported.has(gate.kind));
}

export function createWasmEngine(
  netlist: Netlist,
  options?: { defaultDelayPs?: number },
): SimulatorEngine | null {
  if (!supportsWasmNetlist(netlist)) return null;
  // The scalar native contract names programmed memory data `contents`.
  // Preserve the editor/JS `code` contract at this boundary for both memories.
  const engine = SimEngine.fromNetlistJson(JSON.stringify({
    ...netlist,
    gates: netlist.gates.map((gate) =>
      (gate.kind === "ROM4" || gate.kind === "RAM8") && gate.code !== undefined
        ? { ...gate, contents: gate.code }
        : gate,
    ),
  }));
  const normalize = (result: {
    deltas: number;
    changed: string[];
    oscillation: boolean;
    values: Record<string, Logic> | Map<string, Logic>;
    time_ps?: bigint | number;
    transitions?: { time_ps: bigint | number; gate_id: string; node: string; value: Logic }[];
  }): StepResult => ({
    deltas: result.deltas,
    changed: result.changed,
    oscillation: result.oscillation,
    values: result.values instanceof Map ? Object.fromEntries(result.values) : result.values,
    ...(result.time_ps === undefined ? {} : { timePs: Number(result.time_ps) }),
    ...(result.transitions
      ? {
          transitions: result.transitions.map((transition) => ({
            timePs: Number(transition.time_ps),
            gateId: transition.gate_id,
            node: transition.node,
            value: transition.value,
          })),
        }
      : {}),
  });
  return {
    setInput: (gateId, value) => engine.setInput(gateId, value),
    settle: () => normalize(engine.settle()),
    settleTimed: () => normalize(engine.settleTimed(BigInt(options?.defaultDelayPs ?? 100))),
    explainNode: (node) => JSON.parse(engine.explainNodeJson(node)) as NodeExplanation,
    dispose: () => engine.free(),
  };
}
