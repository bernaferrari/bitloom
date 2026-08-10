import { JsEngine, type Netlist, type StepResult } from "./engine";
import type { Logic } from "./logic";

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

export type ContractAction =
  | { type: "settle" }
  | { type: "settleTimed" }
  | { type: "setInput"; gateId: string; value: Logic }
  | { type: "preload"; node: string; value: Logic };
export type ContractVector = {
  id: string;
  category: (typeof CONTRACT_CATEGORIES)[number];
  irVersion?: "flat-netlist-v1";
  netlist: Netlist;
  options?: { timed?: boolean; defaultDelayPs?: number };
  actions?: ContractAction[];
  expected: {
    values?: Record<string, Logic>;
    oscillation: boolean;
    minimumDeltas?: number;
    timePs?: number;
  };
  support: { js: (typeof CONTRACT_SUPPORT)[number]; rust: (typeof CONTRACT_SUPPORT)[number] };
};
export type ContractDocument = {
  contract: "SimulationContractV1";
  logicValues: Logic[];
  vectors: ContractVector[];
};

export function parseContractDocument(input: unknown): ContractDocument {
  if (!input || typeof input !== "object") throw new Error("contract document must be an object");
  const document = input as Partial<ContractDocument>;
  if (document.contract !== "SimulationContractV1")
    throw new Error("unsupported simulation contract");
  if (!Array.isArray(document.vectors) || document.vectors.length === 0)
    throw new Error("contract vectors are required");
  const ids = new Set<string>();
  for (const vector of document.vectors) {
    if (!vector.id || ids.has(vector.id))
      throw new Error(`duplicate or empty vector id: ${vector.id}`);
    ids.add(vector.id);
    if (!CONTRACT_CATEGORIES.includes(vector.category))
      throw new Error(`invalid category: ${vector.category}`);
    if (
      !vector.netlist ||
      !Array.isArray(vector.netlist.nodes) ||
      !Array.isArray(vector.netlist.gates)
    )
      throw new Error(`missing netlist: ${vector.id}`);
    if (
      !CONTRACT_SUPPORT.includes(vector.support.js) ||
      !CONTRACT_SUPPORT.includes(vector.support.rust)
    )
      throw new Error(`invalid support status: ${vector.id}`);
    if (!vector.actions?.length) vector.actions = [{ type: "settle" }];
  }
  return document as ContractDocument;
}

export function runContractVector(vector: ContractVector): StepResult {
  const engine = new JsEngine(vector.netlist, vector.options);
  let result: StepResult | undefined;
  for (const action of vector.actions ?? [{ type: "settle" as const }]) {
    if (action.type === "preload") engine.preloadNode(action.node, action.value);
    else if (action.type === "setInput") engine.setInput(action.gateId, action.value);
    else result = action.type === "settleTimed" ? engine.settleTimed() : engine.settle();
  }
  return result ?? engine.settle();
}
