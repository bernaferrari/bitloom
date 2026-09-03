import {
  PackedEngineV2,
  PackedTimedEngineV2,
  JsEngine,
  elaboratePackedNetlistV2,
  type HierarchicalPackedNetlistV2,
  type Logic,
  type Netlist,
  type NodeExplanation,
  type PackedStepResultV2,
  type PackedTimedStepResultV2,
  type StepResult,
} from "@signal-foundry/simulator-js";
import type { PackedLogicValue } from "@signal-foundry/core";
import { createSimulationWorkerClient, type SimulationWorkerClient } from "./workerClient";
import {
  createPackedSimulationWorkerClient,
  type PackedSimulationWorkerClient,
} from "./packedWorkerClient";
import {
  createPackedTimedWasmEngine,
  createPackedWasmEngine,
  createWasmEngine,
  type PackedSimulatorEngine,
  type PackedTimedSimulatorEngine,
  type SimulatorEngine,
} from "@signal-foundry/simulator-wasm";

export type SimulationBackendName = "js" | "wasm";
export type SimulationBackendPreference = "automatic" | SimulationBackendName;
export type SimulationExecutionLane = "main" | "worker";
export type SimulationDiagnostic = {
  backend: SimulationBackendName;
  limitations: string[];
  execution?: SimulationExecutionLane;
  reason?: string;
};

type EnginePort = {
  setInput: (gateId: string, value: Logic) => void;
  settle: () => StepResult;
  settleTimed: () => StepResult;
  get: (node: string) => Logic;
  explain?: (node: string) => NodeExplanation;
  dispose: () => void;
};

export type SimulationSessionConfig = {
  netlist: Netlist;
  revision: number;
  timed: boolean;
  backend?: SimulationBackendPreference;
  defaultDelayPs?: number;
  requireExplanation?: boolean;
};

function jsPort(netlist: Netlist, timed: boolean, defaultDelayPs: number): EnginePort {
  const engine = new JsEngine(netlist, { timed, defaultDelayPs });
  return {
    setInput: (gateId, value) => engine.setInput(gateId, value),
    settle: () => engine.settle(),
    settleTimed: () => engine.settleTimed(),
    get: (node) => engine.get(node),
    explain: (node) => engine.explain(node),
    dispose: () => {},
  };
}

function wasmPort(engine: SimulatorEngine): EnginePort {
  let values: Record<string, Logic> = {};
  const record = (result: StepResult) => {
    values = result.values;
    return result;
  };
  return {
    setInput: engine.setInput,
    settle: () => record(engine.settle()),
    settleTimed: () => record(engine.settleTimed()),
    get: (node) => values[node] ?? "X",
    explain: (node) => engine.explainNode(node),
    dispose: engine.dispose,
  };
}

const WORKER_GATE_THRESHOLD = 500;

/**
 * Worker execution is deliberately limited to stateless scalar graphs. The
 * persistent main-thread session remains authoritative for sequential,
 * timed, explanatory, and packed designs until those state machines have a
 * transfer-safe worker protocol of their own.
 */
export function isWorkerEligible(config: SimulationSessionConfig): boolean {
  if (
    config.backend === "wasm" ||
    config.timed ||
    config.requireExplanation ||
    config.netlist.gates.length < WORKER_GATE_THRESHOLD
  )
    return false;
  return !config.netlist.gates.some(
    (gate) =>
      gate.kind === "DFF" ||
      gate.kind === "TFF" ||
      gate.kind === "JKFF" ||
      gate.kind === "LATCH" ||
      gate.kind === "SR" ||
      gate.kind === "REGISTER" ||
      gate.kind === "RAM8" ||
      gate.kind === "ROM4",
  );
}

export class SimulationSession {
  readonly key: string;
  private engine: EnginePort;
  private diagnosticValue: SimulationDiagnostic;
  private readonly config: SimulationSessionConfig;
  private lastInputs: Record<string, Logic> = {};
  private workerClient: SimulationWorkerClient | null = null;
  private lastResult: StepResult | null = null;

  constructor(config: SimulationSessionConfig) {
    this.config = config;
    const delay = config.defaultDelayPs ?? 100;
    this.key = `${config.revision}:${config.timed ? 1 : 0}:${config.backend ?? "automatic"}:${JSON.stringify(config.netlist)}`;
    const worker = isWorkerEligible(config) ? createSimulationWorkerClient() : null;
    if (worker) {
      this.workerClient = worker;
      this.engine = {
        setInput: () => {},
        settle: () => {
          throw new Error("worker-backed simulation requires runAsync");
        },
        settleTimed: () => {
          throw new Error("worker-backed simulation does not support timed runs");
        },
        get: (node) => this.lastResult?.values[node] ?? "X",
        dispose: () => worker.dispose(),
      };
      this.diagnosticValue = {
        backend: "js",
        execution: "worker",
        limitations: ["worker"],
        reason: "large-combinational-graph",
      };
      return;
    }
    if (config.backend === "js") {
      this.engine = jsPort(config.netlist, config.timed, delay);
      this.diagnosticValue = { backend: "js", limitations: [], reason: "backend-requested" };
      return;
    }
    // Rust/WASM serves every design now that explain() ships in the WASM
    // engine; the JS engine stays only as the fallback for netlists the
    // WASM loader rejects (and as the cross-engine test oracle).
    const wasm = createWasmEngine(config.netlist, { defaultDelayPs: delay });
    if (wasm) {
      this.engine = wasmPort(wasm);
      this.diagnosticValue = { backend: "wasm", limitations: [] };
    } else if (config.backend !== "wasm") {
      this.engine = jsPort(config.netlist, config.timed, delay);
      this.diagnosticValue = { backend: "js", limitations: [], reason: "wasm-netlist-unsupported" };
    } else {
      throw new Error("Requested WASM simulator does not support this netlist");
    }
  }

  diagnostic(): SimulationDiagnostic {
    return this.diagnosticValue;
  }

  run(inputs: Record<string, Logic>): StepResult {
    if (this.workerClient) throw new Error("worker-backed simulation requires runAsync");
    this.lastInputs = { ...inputs };
    for (const gate of this.config.netlist.gates) {
      if (gate.kind === "INPUT" || gate.kind === "CLOCK")
        this.engine.setInput(gate.id, inputs[gate.id] ?? gate.drive ?? "0");
    }
    this.lastResult = this.config.timed ? this.engine.settleTimed() : this.engine.settle();
    return this.lastResult;
  }

  async runAsync(inputs: Record<string, Logic>): Promise<StepResult> {
    this.lastInputs = { ...inputs };
    if (this.workerClient) {
      this.workerClient.cancelPending(this.config.revision);
      this.lastResult = await this.workerClient.run(
        this.config.netlist,
        inputs,
        this.config.timed,
        this.config.revision,
        this.config.defaultDelayPs,
      );
      return this.lastResult;
    }
    return this.run(inputs);
  }

  get(node: string): Logic {
    return this.engine.get(node);
  }

  explain(node: string): NodeExplanation | null {
    return this.engine.explain?.(node) ?? null;
  }

  enableExplanation(): boolean {
    if (this.workerClient) {
      this.workerClient.dispose();
      this.workerClient = null;
      this.engine = jsPort(
        this.config.netlist,
        this.config.timed,
        this.config.defaultDelayPs ?? 100,
      );
      this.diagnosticValue = {
        backend: "js",
        execution: "main",
        limitations: [],
        reason: "explanation-requested",
      };
      this.run(this.lastInputs);
      return true;
    }
    if (this.engine.explain) return true;
    if (this.config.netlist.gates.some((gate) => gate.kind === "DFF" || gate.kind === "RAM8"))
      return false;
    this.engine.dispose();
    this.engine = jsPort(this.config.netlist, this.config.timed, this.config.defaultDelayPs ?? 100);
    this.diagnosticValue = {
      backend: "js",
      execution: "main",
      limitations: [],
      reason: "explanation-requested",
    };
    this.run(this.lastInputs);
    return true;
  }

  dispose(): void {
    this.engine.dispose();
  }
}

export class SimulationSessionManager {
  private current: SimulationSession | null = null;

  session(config: SimulationSessionConfig): SimulationSession {
    const key = `${config.revision}:${config.timed ? 1 : 0}:${config.backend ?? "automatic"}:${JSON.stringify(config.netlist)}`;
    if (this.current?.key !== key) {
      this.current?.dispose();
      this.current = new SimulationSession(config);
    }
    return this.current;
  }

  dispose(): void {
    this.current?.dispose();
    this.current = null;
  }
}

export type PackedSimulationSessionConfig = Readonly<{
  netlist: HierarchicalPackedNetlistV2;
  timed: boolean;
  backend?: SimulationBackendPreference;
  defaultDelayPs?: number;
}>;

export type PackedSimulationStep = PackedStepResultV2 | PackedTimedStepResultV2;

const PACKED_WORKER_GATE_THRESHOLD = 500;

/**
 * Packed worker execution is limited to stateless, untimed graphs. Sequential,
 * memory, and transport-timed graphs retain their persistent WASM/JS session
 * on the main thread until their worker protocol carries state checkpoints.
 */
export function isPackedWorkerEligible(
  config: PackedSimulationSessionConfig,
  workerAvailable = typeof Worker !== "undefined",
): boolean {
  if (
    !workerAvailable ||
    config.backend === "wasm" ||
    config.timed ||
    config.netlist.modules[config.netlist.top] === undefined
  )
    return false;
  const gates = Object.values(config.netlist.modules).flatMap((module) => module.gates);
  if (gates.length < PACKED_WORKER_GATE_THRESHOLD) return false;
  return gates.every(
    (gate) =>
      gate.kind !== "register" &&
      gate.kind !== "counter" &&
      gate.kind !== "ram" &&
      !("delayPs" in gate && gate.delayPs !== undefined),
  );
}

export class PackedSimulationSession {
  readonly key: string;
  private readonly untimed: PackedSimulatorEngine | PackedEngineV2 | null;
  private readonly timed: PackedTimedSimulatorEngine | PackedTimedEngineV2 | null;
  private readonly diagnosticValue: SimulationDiagnostic;
  private readonly workerClient: PackedSimulationWorkerClient | null;
  private timePs = 0;

  constructor(private readonly config: PackedSimulationSessionConfig) {
    const delay = config.defaultDelayPs ?? 100;
    this.key = `${config.timed ? 1 : 0}:${delay}:${config.backend ?? "automatic"}:${JSON.stringify(config.netlist)}`;
    const worker = isPackedWorkerEligible(config) ? createPackedSimulationWorkerClient() : null;
    if (worker) {
      this.workerClient = worker;
      this.untimed = null;
      this.timed = null;
      this.diagnosticValue = {
        backend: "js",
        execution: "worker",
        limitations: ["explain", "worker"],
        reason: "large-packed-combinational-graph",
      };
      return;
    }
    this.workerClient = null;
    if (config.timed) {
      const wasm =
        config.backend === "js" ? null : createPackedTimedWasmEngine(config.netlist, delay);
      if (config.backend === "wasm" && !wasm)
        throw new Error("Requested WASM simulator does not support this packed netlist");
      this.timed = wasm ?? new PackedTimedEngineV2(elaboratePackedNetlistV2(config.netlist), delay);
      this.untimed = null;
      this.diagnosticValue = {
        backend: wasm ? "wasm" : "js",
        limitations: ["explain"],
        ...(!wasm
          ? {
              reason: config.backend === "js" ? "backend-requested" : "packed-wasm-unavailable",
            }
          : {}),
      };
    } else {
      const wasm = config.backend === "js" ? null : createPackedWasmEngine(config.netlist);
      if (config.backend === "wasm" && !wasm)
        throw new Error("Requested WASM simulator does not support this packed netlist");
      this.untimed = wasm ?? new PackedEngineV2(elaboratePackedNetlistV2(config.netlist));
      this.timed = null;
      this.diagnosticValue = {
        backend: wasm ? "wasm" : "js",
        limitations: ["explain"],
        ...(!wasm
          ? {
              reason: config.backend === "js" ? "backend-requested" : "packed-wasm-unavailable",
            }
          : {}),
      };
    }
  }

  diagnostic(): SimulationDiagnostic {
    return this.diagnosticValue;
  }

  run(inputs: Readonly<Record<string, PackedLogicValue>>): PackedSimulationStep {
    if (this.workerClient) throw new Error("packed worker-backed simulation requires runAsync");
    if (this.untimed) {
      for (const [gateId, value] of Object.entries(inputs)) this.untimed.setInput(gateId, value);
      return this.untimed.settle();
    }
    const at = this.timePs;
    for (const [gateId, value] of Object.entries(inputs))
      this.timed!.scheduleInput(gateId, value, at);
    const result = this.timed!.settleTimed();
    this.timePs = result.timePs + 1;
    return result;
  }

  async runAsync(
    inputs: Readonly<Record<string, PackedLogicValue>>,
    revision: number,
  ): Promise<PackedSimulationStep> {
    if (this.workerClient) {
      this.workerClient.cancelPending(this.key, revision);
      return this.workerClient.run(this.config.netlist, this.key, inputs, revision);
    }
    return this.run(inputs);
  }

  dispose(): void {
    if (this.workerClient) {
      this.workerClient.dispose(this.key);
      return;
    }
    if (this.untimed && "dispose" in this.untimed) this.untimed.dispose();
    if (this.timed && "dispose" in this.timed) this.timed.dispose();
  }
}

export class PackedSimulationSessionManager {
  private current: PackedSimulationSession | null = null;

  session(config: PackedSimulationSessionConfig): PackedSimulationSession {
    const key = `${config.timed ? 1 : 0}:${config.defaultDelayPs ?? 100}:${config.backend ?? "automatic"}:${JSON.stringify(config.netlist)}`;
    if (this.current?.key !== key) {
      this.current?.dispose();
      this.current = new PackedSimulationSession(config);
    }
    return this.current;
  }

  dispose(): void {
    this.current?.dispose();
    this.current = null;
  }
}
