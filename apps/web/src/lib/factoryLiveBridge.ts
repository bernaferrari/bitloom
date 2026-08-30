/**
 * Factory live bridge — converts the canonical simulation artifacts (scalar
 * netlist or flat packed netlist plus one executed timed trace) into a
 * `FactoryArchitecture` and measures it with `measureFactoryThroughput`.
 *
 * Everything here is derived from topology + executed events; no completion
 * flags, wall time, or authored budgets feed the measurement. Pure functions
 * so the editor can call it from the sim-sync path without Solid state.
 */
import type { Gate, Netlist } from "@signal-foundry/simulator-js";
import { defaultGateDelayPs } from "@signal-foundry/simulator-js";
import type { FlatPackedNetlistV2, PackedGateV2 } from "@signal-foundry/simulator-js";
import {
  measureFactoryThroughput,
  type FactoryArchitecture,
  type FactoryNode,
} from "./factoryThroughput";
import type { ThroughputBottleneck } from "./throughput";

/** One observed signal transition from an executed timed trace. */
export type LiveTraceTransition = Readonly<{
  atPs: number;
  node: string;
  value: "0" | "1" | "X" | "Z";
}>;

/** Simulator delay-table value for a scalar gate (explicit delay wins). */
function gateDelayPs(gate: Pick<Gate, "kind" | "delayPs">): number {
  return gate.delayPs ?? defaultGateDelayPs(gate.kind);
}

const SINK_KINDS = new Set(["OUTPUT", "LED", "PROBE", "ASSERT", "SCOPE"]);

/**
 * Scalar netlist → factory architecture.
 *
 * INPUT/CLOCK gates become sources, OUTPUT/LED/PROBE/ASSERT/SCOPE become
 * sinks, everything else is a gate node with its simulator delay table value.
 */
export function architectureFromNetlist(netlist: Netlist, id = "live"): FactoryArchitecture {
  const nodes: FactoryNode[] = [];
  const nestedPrefixes = new Set(
    netlist.gates
      .map((gate) => gate.id.match(/^([^/]+)\//)?.[1])
      .filter((prefix): prefix is string => prefix !== undefined),
  );
  const nestedGates = netlist.gates.filter((gate) => gate.id.includes("/"));
  const chipIdFor = (gateId: string) => {
    const prefix = gateId.match(/^([^/]+)\//)?.[1];
    return prefix && nestedPrefixes.has(prefix) ? `chip:${prefix}` : null;
  };
  const nestedIncoming = new Map<string, string[]>();
  for (const gate of nestedGates) nestedIncoming.set(gate.id, []);
  const nestedOutputByNode = new Map<string, string>();
  for (const gate of nestedGates) {
    if (!SINK_KINDS.has(gate.kind)) {
      const output = gate.outputs?.[0] ?? gate.output;
      if (output) nestedOutputByNode.set(output, gate.id);
    }
  }
  for (const gate of nestedGates) {
    for (const input of gate.inputs) {
      const parent = nestedOutputByNode.get(input);
      if (parent && parent !== gate.id) nestedIncoming.get(gate.id)?.push(parent);
    }
  }
  const nestedDelay = new Map<string, number>();
  const delayForNestedGate = (gateId: string): number => {
    const cached = nestedDelay.get(gateId);
    if (cached !== undefined) return cached;
    const gate = nestedGates.find((candidate) => candidate.id === gateId);
    const parentDelay = (nestedIncoming.get(gateId) ?? []).reduce(
      (max, parent) => Math.max(max, delayForNestedGate(parent)),
      0,
    );
    const delay = parentDelay + (gate ? gateDelayPs(gate) : 0);
    nestedDelay.set(gateId, delay);
    return delay;
  };
  for (const prefix of nestedPrefixes) {
    const members = nestedGates.filter((gate) => chipIdFor(gate.id) === `chip:${prefix}`);
    nodes.push({
      id: `chip:${prefix}`,
      kind: "chip",
      delayPs: Math.max(0, ...members.map((gate) => delayForNestedGate(gate.id))),
    });
  }
  for (const gate of netlist.gates) {
    if (chipIdFor(gate.id)) continue;
    if (gate.kind === "INPUT" || gate.kind === "CLOCK") {
      nodes.push({ id: gate.id, kind: "source", delayPs: 0 });
    } else if (SINK_KINDS.has(gate.kind)) {
      nodes.push({ id: gate.id, kind: "sink", delayPs: 0 });
    } else {
      nodes.push({ id: gate.id, kind: "gate", delayPs: gateDelayPs(gate) });
    }
  }
  // Wire each gate's output to every consumer by matching input node names.
  const outputByNode = new Map<string, string>();
  for (const gate of netlist.gates) {
    if (SINK_KINDS.has(gate.kind)) continue;
    const out = gate.outputs?.[0] ?? gate.output;
    if (out) outputByNode.set(out, gate.id);
  }
  const wiredEdges: { from: string; to: string }[] = [];
  for (const gate of netlist.gates) {
    for (const input of gate.inputs) {
      const driver = outputByNode.get(input);
      if (!driver || driver === gate.id) continue;
      const from = chipIdFor(driver) ?? driver;
      const to = chipIdFor(gate.id) ?? gate.id;
      if (from !== to && !wiredEdges.some((edge) => edge.from === from && edge.to === to)) {
        wiredEdges.push({ from, to });
      }
    }
  }
  return { id, nodes, edges: wiredEdges };
}

/** Uniform access to a packed gate's named port nodes across op kinds. */
type PackedPorts = {
  input?: string;
  output?: string;
  whenZero?: string;
  whenOne?: string;
  select?: string;
  left?: string;
  right?: string;
  value?: string;
  amount?: string;
  inputs?: readonly string[];
  outputs?: readonly string[];
};

/** Net nodes observed by sink gates (OUTPUT/LED/PROBE/ASSERT/SCOPE). */
export function sinkOutputNodes(netlist: Netlist): readonly string[] {
  return netlist.gates
    .filter((gate) => SINK_KINDS.has(gate.kind))
    .map((gate) => gate.inputs[0] ?? gate.output);
}

/**
 * Flat packed netlist → factory architecture. Packed ops carry explicit
 * delays (`delayPs`, defaulting to the same simulator delay table via the
 * packed op class); registers/counters/RAM are sequential capacity units.
 */
export function architectureFromPackedFlat(
  flat: FlatPackedNetlistV2,
  id = "live-packed",
): FactoryArchitecture {
  const nodes: FactoryNode[] = [];
  for (const gate of flat.gates) {
    if (gate.kind === "input") {
      nodes.push({ id: gate.id, kind: "source", delayPs: 0 });
    } else {
      nodes.push({ id: gate.id, kind: "gate", delayPs: packedGateDelayPs(gate) });
    }
  }
  const portsByNode = packedOutputNodes(flat);
  const edges: { from: string; to: string }[] = [];
  for (const gate of flat.gates) {
    if (gate.kind === "input") continue;
    for (const node of packedInputNodes(gate)) {
      const driver = portsByNode.get(node);
      if (driver && driver !== gate.id) edges.push({ from: driver, to: gate.id });
    }
  }
  return { id, nodes, edges };
}

function packedOutputNodes(flat: FlatPackedNetlistV2): Map<string, string> {
  const byNode = new Map<string, string>();
  for (const gate of flat.gates) {
    for (const node of packedOutputNodesOfGate(gate)) byNode.set(node, gate.id);
  }
  return byNode;
}

function packedOutputNodesOfGate(gate: PackedGateV2): readonly string[] {
  switch (gate.kind) {
    case "input":
      return [gate.output];
    case "unary":
    case "binary":
    case "mux":
    case "decoder":
    case "concat":
    case "slice":
    case "resolve":
      return [gate.output];
    case "split":
      return gate.outputs;
    case "shift":
      return [gate.output];
    case "register":
    case "counter":
      return [gate.output];
    case "ram":
      return [gate.readData];
  }
}

function packedInputNodes(gate: PackedGateV2): readonly string[] {
  const ports = gate as unknown as PackedPorts;
  switch (gate.kind) {
    case "input":
      return [];
    case "unary":
      return [ports.input!];
    case "binary":
      return [ports.left!, ports.right!];
    case "mux":
      return [ports.whenZero!, ports.whenOne!, ports.select!];
    case "decoder":
      return [ports.input!];
    case "concat":
      return ports.inputs ?? [];
    case "slice":
    case "split":
      return [ports.input!];
    case "shift":
      return [ports.value!, ports.amount!];
    case "resolve":
      return ports.inputs ?? [];
    case "register":
      return [gate.data, gate.clock, gate.reset];
    case "counter":
      return [gate.clock, gate.reset, gate.enable];
    case "ram":
      return [gate.address, gate.writeData, gate.writeEnable, gate.clock];
  }
}

function packedGateDelayPs(gate: PackedGateV2): number {
  if ("delayPs" in gate && typeof gate.delayPs === "number") return gate.delayPs;
  switch (gate.kind) {
    case "unary":
      return defaultGateDelayPs("NOT");
    case "binary":
      return defaultGateDelayPs("AND");
    case "mux":
      return defaultGateDelayPs("MUX2");
    case "decoder":
      return defaultGateDelayPs("DECODER24");
    case "slice":
    case "split":
    case "concat":
      return defaultGateDelayPs("BUF");
    case "shift":
      return defaultGateDelayPs("ADDER");
    case "resolve":
      return 0;
    case "register":
    case "counter":
      return defaultGateDelayPs("REGISTER");
    case "ram":
      return defaultGateDelayPs("RAM8");
    case "input":
      return 0;
  }
}

export type MeasureLiveArchitectureArgs = Readonly<{
  architecture: FactoryArchitecture;
  transitions: readonly LiveTraceTransition[];
  /** Net nodes observed by sink gates; transitions here count as delivered. */
  sinkNodes?: readonly string[];
  /** Maps a sink node id to the net-node name the trace records for it. */
  sinkIdFor?: (sinkNodeId: string) => string;
  /** Human label lookup applied to the reported bottleneck node. */
  labelForNode?: (nodeId: string) => string;
}>;

export function measureLiveBottleneck(
  args: MeasureLiveArchitectureArgs,
): ThroughputBottleneck | null {
  if (args.transitions.length === 0) return null;
  const events = args.transitions.map((transition) => ({
    atPs: transition.atPs,
    outputId: transition.node,
    value: transition.value,
  }));
  const sinks = args.architecture.nodes.filter((node) => node.kind === "sink");
  const measured = measureFactoryThroughput(
    {
      ...args.architecture,
      nodes: [
        ...args.architecture.nodes.filter((node) => node.kind !== "sink"),
        ...sinks.map((sink) => ({
          ...sink,
          // Rename sink gate ids to their observed net nodes so trace
          // transitions recorded on wires count as deliveries.
          id: args.sinkIdFor?.(sink.id) ?? sink.id,
        })),
      ],
    },
    events,
  );
  if (measured.bottleneckNodeId == null) return null;
  return {
    nodeId: measured.bottleneckNodeId,
    label: args.labelForNode?.(measured.bottleneckNodeId) ?? measured.bottleneckNodeId,
    reason: measured.bottleneckReason,
    itemsPerNs: measured.itemsPerNs,
  };
}
