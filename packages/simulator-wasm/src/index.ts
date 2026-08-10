import initWasm, {
  SimEngine,
  simulationCapabilitiesJson,
} from "../pkg/simulator_wasm.js";
import type { Logic, Netlist, StepResult } from "@signal-foundry/simulator-js";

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
  reason?: string;
};

export type SimulatorEngine = {
  setInput: (gateId: string, value: Logic) => void;
  settle: () => StepResult;
  settleTimed: () => StepResult;
  dispose: () => void;
};

let ready: Promise<SimulationCapabilitiesV1> | null = null;
let capabilities: SimulationCapabilitiesV1 | null = null;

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
      const parsed = JSON.parse(simulationCapabilitiesJson()) as SimulationCapabilitiesV1;
      if (parsed.contract !== "SimulationContractV1" || parsed.signalModel !== "scalar-four-state")
        throw new Error("unsupported WASM simulation contract");
      capabilities = parsed;
      return parsed;
    })();
    return { available: true, engine: "wasm", capabilities: await ready };
  } catch (error) {
    ready = null;
    capabilities = null;
    return {
      available: false,
      engine: "js-fallback",
      reason: error instanceof Error ? error.message : "WASM initialization failed",
    };
  }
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
  const engine = SimEngine.fromNetlistJson(JSON.stringify(netlist));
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
    dispose: () => engine.free(),
  };
}
