import type { Logic } from "./logic";
import type { Netlist } from "./engine";

export type FlatNetlistV1 = {
  version: "flat-netlist-v1";
  signalModel: "scalar-four-state";
  name: string;
  netlist: Netlist;
};

const logicValues = new Set<Logic>(["0", "1", "X", "Z"]);

export function parseFlatNetlistV1(input: unknown): FlatNetlistV1 {
  if (!input || typeof input !== "object") throw new Error("flat netlist IR must be an object");
  const ir = input as Partial<FlatNetlistV1>;
  if (ir.version !== "flat-netlist-v1") throw new Error("unsupported flat netlist version");
  if (ir.signalModel !== "scalar-four-state")
    throw new Error("flat-netlist-v1 supports scalar four-state signals only");
  if (
    !ir.name ||
    !ir.netlist ||
    !Array.isArray(ir.netlist.nodes) ||
    !Array.isArray(ir.netlist.gates)
  )
    throw new Error("flat netlist name, nodes, and gates are required");
  const nodes = new Set(ir.netlist.nodes);
  const gateIds = new Set<string>();
  for (const gate of ir.netlist.gates) {
    if (!gate.id || gateIds.has(gate.id)) throw new Error(`duplicate or empty gate id: ${gate.id}`);
    gateIds.add(gate.id);
    if (!nodes.has(gate.output) || gate.inputs.some((node) => !nodes.has(node)))
      throw new Error(`gate references undeclared node: ${gate.id}`);
    if (gate.drive !== undefined && !logicValues.has(gate.drive))
      throw new Error(`invalid four-state drive: ${gate.id}`);
  }
  return ir as FlatNetlistV1;
}
