import type { Gate, Netlist } from "./engine";

export type HierarchicalInstanceV1 = {
  id: string;
  module: string;
  connections: Record<string, string>;
};

export type HierarchicalModuleV1 = {
  nodes: string[];
  ports?: Record<string, string>;
  gates: Gate[];
  instances?: HierarchicalInstanceV1[];
};

export type HierarchicalNetlistV1 = {
  version: "hierarchical-netlist-v1";
  top: string;
  modules: Record<string, HierarchicalModuleV1>;
};

/** Elaborate a versioned hierarchy into the shared flat-netlist-v1 contract. */
export function elaborateHierarchicalNetlist(ir: HierarchicalNetlistV1): Netlist {
  if (ir.version !== "hierarchical-netlist-v1") throw new Error(`unsupported IR: ${ir.version}`);
  const gates: Gate[] = [];
  const nodes = new Set<string>();

  function visit(moduleName: string, path: string, externalNodes: Record<string, string>): void {
    const module = ir.modules[moduleName];
    if (!module) throw new Error(`unknown module: ${moduleName}`);
    const portNodes = Object.fromEntries(
      Object.entries(module.ports ?? {}).map(([port, node]) => [node, externalNodes[port]]),
    );
    const resolveNode = (node: string) => portNodes[node] ?? `${path}.${node}`;
    module.nodes.forEach((node) => nodes.add(resolveNode(node)));
    module.gates.forEach((gate) => {
      const elaborated: Gate = {
        ...gate,
        id: `${path}/${gate.id}`,
        inputs: gate.inputs.map(resolveNode),
        output: resolveNode(gate.output),
      };
      if (gate.outputs) elaborated.outputs = gate.outputs.map(resolveNode);
      gates.push(elaborated);
    });
    for (const instance of module.instances ?? []) {
      const connections = Object.fromEntries(
        Object.entries(instance.connections).map(([port, node]) => [port, resolveNode(node)]),
      );
      visit(instance.module, `${path}/${instance.id}`, connections);
    }
  }

  visit(ir.top, ir.top, {});
  return { nodes: [...nodes].sort(), gates };
}
