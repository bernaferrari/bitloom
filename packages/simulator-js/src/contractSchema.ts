import { JsEngine, type Netlist, type StepResult } from "./engine";
import type { Logic } from "./logic";
import { elaborateHierarchicalNetlist, type HierarchicalNetlistV1 } from "./hierarchicalIr";

export const CONTRACT_CATEGORIES = [
  "combinational",
  "delta_cycles",
  "contention",
  "four_state_resolution",
  "sequential",
  "memory",
  "hierarchy",
  "oscillation",
  "timing",
] as const;
export const CONTRACT_SUPPORT = [
  "executable",
  "known-divergence",
  "unsupported-gate",
  "no-elaborator",
  "preload-pending",
  "no-time-wheel",
] as const;

export type ContractExpectation = {
  values?: Record<string, Logic>;
  oscillation: boolean;
  minimumDeltas?: number;
  timePs?: number;
  transitions?: { timePs: number; node: string; value: Logic }[];
};
export type ContractAction =
  | { type: "settle"; expect: ContractExpectation }
  | { type: "settleTimed"; expect: ContractExpectation }
  | { type: "setInput"; gateId: string; value: Logic }
  | { type: "scheduleInput"; gateId: string; value: Logic; timePs: number }
  | { type: "preload"; node: string; value: Logic };
export type ContractVector = {
  id: string;
  category: (typeof CONTRACT_CATEGORIES)[number];
  irVersion?: "flat-netlist-v1";
  netlist?: Netlist;
  hierarchicalIr?: HierarchicalNetlistV1;
  options?: { timed?: boolean; defaultDelayPs?: number };
  actions?: ContractAction[];
  expected: ContractExpectation;
  support: { js: (typeof CONTRACT_SUPPORT)[number]; rust: (typeof CONTRACT_SUPPORT)[number] };
};
export type ContractDocument = {
  contract: "SimulationContractV1";
  signalModel: "scalar-four-state";
  logicValues: Logic[];
  vectors: ContractVector[];
};

export function parseContractDocument(input: unknown): ContractDocument {
  if (!input || typeof input !== "object") throw new Error("contract document must be an object");
  const document = input as Partial<ContractDocument>;
  if (document.contract !== "SimulationContractV1")
    throw new Error("unsupported simulation contract");
  if (document.signalModel !== "scalar-four-state")
    throw new Error("SimulationContractV1 supports scalar four-state signals only");
  if (!Array.isArray(document.vectors) || document.vectors.length === 0)
    throw new Error("contract vectors are required");
  const ids = new Set<string>();
  for (const vector of document.vectors) {
    if (!vector.id || ids.has(vector.id))
      throw new Error(`duplicate or empty vector id: ${vector.id}`);
    ids.add(vector.id);
    if (!CONTRACT_CATEGORIES.includes(vector.category))
      throw new Error(`invalid category: ${vector.category}`);
    if (!vector.netlist && !vector.hierarchicalIr) throw new Error(`missing netlist: ${vector.id}`);
    if (
      vector.netlist &&
      (!Array.isArray(vector.netlist.nodes) || !Array.isArray(vector.netlist.gates))
    )
      throw new Error(`invalid flat netlist: ${vector.id}`);
    if (vector.hierarchicalIr && vector.hierarchicalIr.version !== "hierarchical-netlist-v1")
      throw new Error(`invalid hierarchy IR: ${vector.id}`);
    if (
      !CONTRACT_SUPPORT.includes(vector.support.js) ||
      !CONTRACT_SUPPORT.includes(vector.support.rust)
    )
      throw new Error(`invalid support status: ${vector.id}`);
    if (!vector.actions?.length) vector.actions = [{ type: "settle", expect: vector.expected }];
    for (const action of vector.actions) {
      if ((action.type === "settle" || action.type === "settleTimed") && !action.expect)
        throw new Error(`settle action requires checkpoint expectation: ${vector.id}`);
    }
  }
  return document as ContractDocument;
}

export function runContractVector(vector: ContractVector): StepResult {
  return runContractTrace(vector).at(-1)!;
}

export function runContractTrace(vector: ContractVector): StepResult[] {
  const netlist = vector.hierarchicalIr
    ? elaborateHierarchicalNetlist(vector.hierarchicalIr)
    : vector.netlist!;
  const engine = new JsEngine(netlist, vector.options);
  const checkpoints: StepResult[] = [];
  for (const action of vector.actions ?? [{ type: "settle" as const, expect: vector.expected }]) {
    if (action.type === "preload") engine.preloadNode(action.node, action.value);
    else if (action.type === "setInput") engine.setInput(action.gateId, action.value);
    else if (action.type === "scheduleInput")
      engine.scheduleInput(action.gateId, action.value, action.timePs);
    else checkpoints.push(action.type === "settleTimed" ? engine.settleTimed() : engine.settle());
  }
  return checkpoints;
}
