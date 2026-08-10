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
import {
  createPackedTimedWasmEngine,
  createPackedWasmEngine,
  createWasmEngine,
  type PackedSimulatorEngine,
  type PackedTimedSimulatorEngine,
  type SimulatorEngine,
} from "@signal-foundry/simulator-wasm";

export type SimulationBackendName = "js" | "wasm";
export type SimulationDiagnostic = {
  backend: SimulationBackendName;
  limitations: string[];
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
    dispose: engine.dispose,
  };
}

export class SimulationSession {
  readonly key: string;
  private engine: EnginePort;
  private diagnosticValue: SimulationDiagnostic;
  private readonly config: SimulationSessionConfig;
  private lastInputs: Record<string, Logic> = {};

  constructor(config: SimulationSessionConfig) {
    this.config = config;
    const delay = config.defaultDelayPs ?? 100;
    this.key = `${config.revision}:${config.timed ? 1 : 0}:${JSON.stringify(config.netlist)}`;
    const wasm = config.requireExplanation
      ? null
      : createWasmEngine(config.netlist, { defaultDelayPs: delay });
    if (wasm) {
      this.engine = wasmPort(wasm);
      this.diagnosticValue = { backend: "wasm", limitations: ["explain"] };
    } else {
      this.engine = jsPort(config.netlist, config.timed, delay);
      this.diagnosticValue = {
        backend: "js",
        limitations: [],
        ...(config.requireExplanation ? { reason: "explanation-required" } : {}),
      };
    }
  }

  diagnostic(): SimulationDiagnostic {
    return this.diagnosticValue;
  }

  run(inputs: Record<string, Logic>): StepResult {
    this.lastInputs = { ...inputs };
    for (const gate of this.config.netlist.gates) {
      if (gate.kind === "INPUT" || gate.kind === "CLOCK")
        this.engine.setInput(gate.id, inputs[gate.id] ?? gate.drive ?? "0");
    }
    return this.config.timed ? this.engine.settleTimed() : this.engine.settle();
  }

  get(node: string): Logic {
    return this.engine.get(node);
  }

  explain(node: string): NodeExplanation | null {
    return this.engine.explain?.(node) ?? null;
  }

  enableExplanation(): boolean {
    if (this.engine.explain) return true;
    if (this.config.netlist.gates.some((gate) => gate.kind === "DFF" || gate.kind === "RAM8"))
      return false;
    this.engine.dispose();
    this.engine = jsPort(this.config.netlist, this.config.timed, this.config.defaultDelayPs ?? 100);
    this.diagnosticValue = { backend: "js", limitations: [], reason: "explanation-requested" };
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
    const key = `${config.revision}:${config.timed ? 1 : 0}:${JSON.stringify(config.netlist)}`;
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
  revision: number;
  timed: boolean;
  defaultDelayPs?: number;
}>;

export type PackedSimulationStep = PackedStepResultV2 | PackedTimedStepResultV2;

export class PackedSimulationSession {
  readonly key: string;
  private readonly untimed: PackedSimulatorEngine | PackedEngineV2 | null;
  private readonly timed: PackedTimedSimulatorEngine | PackedTimedEngineV2 | null;
  private readonly diagnosticValue: SimulationDiagnostic;
  private timePs = 0;

  constructor(private readonly config: PackedSimulationSessionConfig) {
    const delay = config.defaultDelayPs ?? 100;
    this.key = `${config.revision}:${config.timed ? 1 : 0}:${JSON.stringify(config.netlist)}`;
    if (config.timed) {
      const wasm = createPackedTimedWasmEngine(config.netlist, delay);
      this.timed = wasm ?? new PackedTimedEngineV2(elaboratePackedNetlistV2(config.netlist), delay);
      this.untimed = null;
      this.diagnosticValue = {
        backend: wasm ? "wasm" : "js",
        limitations: ["explain"],
        ...(!wasm ? { reason: "packed-wasm-unavailable" } : {}),
      };
    } else {
      const wasm = createPackedWasmEngine(config.netlist);
      this.untimed = wasm ?? new PackedEngineV2(elaboratePackedNetlistV2(config.netlist));
      this.timed = null;
      this.diagnosticValue = {
        backend: wasm ? "wasm" : "js",
        limitations: ["explain"],
        ...(!wasm ? { reason: "packed-wasm-unavailable" } : {}),
      };
    }
  }

  diagnostic(): SimulationDiagnostic {
    return this.diagnosticValue;
  }

  run(inputs: Readonly<Record<string, PackedLogicValue>>): PackedSimulationStep {
    if (this.untimed) {
      for (const [gateId, value] of Object.entries(inputs)) this.untimed.setInput(gateId, value);
      return this.untimed.settle();
    }
    const at = this.timePs;
    for (const [gateId, value] of Object.entries(inputs)) this.timed!.scheduleInput(gateId, value, at);
    const result = this.timed!.settleTimed();
    this.timePs = result.timePs + 1;
    return result;
  }

  dispose(): void {
    if (this.untimed && "dispose" in this.untimed) this.untimed.dispose();
    if (this.timed && "dispose" in this.timed) this.timed.dispose();
  }
}

export class PackedSimulationSessionManager {
  private current: PackedSimulationSession | null = null;

  session(config: PackedSimulationSessionConfig): PackedSimulationSession {
    const key = `${config.revision}:${config.timed ? 1 : 0}:${JSON.stringify(config.netlist)}`;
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
