import {
  JsEngine,
  type Logic,
  type Netlist,
  type NodeExplanation,
  type StepResult,
} from "@signal-foundry/simulator-js";
import { createWasmEngine, type SimulatorEngine } from "@signal-foundry/simulator-wasm";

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
