import type { PackedLogicValue } from "@signal-foundry/core";

export type PackedNodeV2 = Readonly<{ id: string; width: number }>;
export type PackedPortV2 = Readonly<{ node: string; direction: "input" | "output" | "inout" }>;
export type PackedGateV2 = Readonly<{
  id: string;
  kind: string;
  inputs: readonly string[];
  output: string;
  drive?: PackedLogicValue;
  delayPs?: number;
}>;
export type PackedModuleV2 = Readonly<{
  nodes: readonly PackedNodeV2[];
  ports?: Readonly<Record<string, PackedPortV2>>;
  gates: readonly PackedGateV2[];
  instances?: readonly Readonly<{ id: string; module: string; connections: Readonly<Record<string, string>> }>[];
}>;
export type HierarchicalPackedNetlistV2 = Readonly<{
  version: "packed-netlist-v2";
  top: string;
  modules: Readonly<Record<string, PackedModuleV2>>;
}>;
export type FlatPackedNetlistV2 = Readonly<{
  version: "flat-packed-netlist-v2";
  nodes: readonly PackedNodeV2[];
  gates: readonly PackedGateV2[];
  sourceMap: Readonly<Record<string, { module: string; instancePath: string; localId: string }>>;
}>;

export function elaboratePackedNetlistV2(ir: HierarchicalPackedNetlistV2): FlatPackedNetlistV2 {
  if (ir.version !== "packed-netlist-v2" || !ir.modules[ir.top]) throw new Error("invalid packed hierarchy root");
  const nodes = new Map<string, number>();
  const gates: PackedGateV2[] = [];
  const sourceMap: Record<string, { module: string; instancePath: string; localId: string }> = {};
  const active = new Set<string>();
  function visit(moduleName: string, path: string, external: Record<string, string>): void {
    if (active.has(moduleName)) throw new Error(`recursive packed module: ${moduleName}`);
    const module = ir.modules[moduleName];
    if (!module) throw new Error(`unknown packed module: ${moduleName}`);
    active.add(moduleName);
    const local = new Map(module.nodes.map((node) => [node.id, node.width]));
    if (local.size !== module.nodes.length) throw new Error(`duplicate node in ${moduleName}`);
    const mapped = new Map<string, string>();
    for (const [portId, port] of Object.entries(module.ports ?? {})) {
      const target = external[portId];
      if (target === undefined && path !== ir.top) throw new Error(`unconnected port: ${path}.${portId}`);
      if (target !== undefined) mapped.set(port.node, target);
    }
    const resolve = (id: string) => mapped.get(id) ?? `${path}.${id}`;
    for (const node of module.nodes) {
      const id = resolve(node.id);
      const prior = nodes.get(id);
      if (prior !== undefined && prior !== node.width) throw new Error(`packed port width mismatch: ${id}`);
      nodes.set(id, node.width);
    }
    const gateIds = new Set<string>();
    for (const gate of module.gates) {
      if (!gate.id || gateIds.has(gate.id)) throw new Error(`duplicate packed gate: ${path}/${gate.id}`);
      gateIds.add(gate.id);
      if (!local.has(gate.output) || gate.inputs.some((id) => !local.has(id))) throw new Error(`undeclared packed gate node: ${path}/${gate.id}`);
      const id = `${path}/${gate.id}`;
      gates.push({ ...gate, id, inputs: gate.inputs.map(resolve), output: resolve(gate.output) });
      sourceMap[id] = { module: moduleName, instancePath: path, localId: gate.id };
    }
    const instanceIds = new Set<string>();
    for (const instance of module.instances ?? []) {
      if (!instance.id || instanceIds.has(instance.id)) throw new Error(`duplicate packed instance: ${path}/${instance.id}`);
      instanceIds.add(instance.id);
      const child = ir.modules[instance.module];
      if (!child) throw new Error(`unknown packed module: ${instance.module}`);
      const connections: Record<string, string> = {};
      for (const [portId, port] of Object.entries(child.ports ?? {})) {
        const localNode = instance.connections[portId];
        if (!localNode || !local.has(localNode)) throw new Error(`missing packed connection: ${path}/${instance.id}.${portId}`);
        const childWidth = child.nodes.find((node) => node.id === port.node)?.width;
        if (childWidth !== local.get(localNode)) throw new Error(`packed port width mismatch: ${path}/${instance.id}.${portId}`);
        connections[portId] = resolve(localNode);
      }
      visit(instance.module, `${path}/${instance.id}`, connections);
    }
    active.delete(moduleName);
  }
  visit(ir.top, ir.top, {});
  return {
    version: "flat-packed-netlist-v2",
    nodes: [...nodes].map(([id, width]) => ({ id, width })).sort((a, b) => a.id.localeCompare(b.id)),
    gates,
    sourceMap,
  };
}
