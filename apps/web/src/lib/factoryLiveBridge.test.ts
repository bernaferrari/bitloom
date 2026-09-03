import { describe, expect, it } from "vitest";
import { netlistFromCircuit, type Netlist } from "@signal-foundry/simulator-js";
import {
  architectureFromNetlist,
  architectureFromPackedFlat,
  measureLiveBottleneck,
  sinkOutputNodes,
} from "./factoryLiveBridge";
import { probeFactoryCrossroadsLive } from "./factoryCrossroads";

const inverterNetlist: Netlist = {
  nodes: ["a", "n1", "y"],
  gates: [
    { id: "in", kind: "INPUT", inputs: [], output: "a", drive: "0" },
    { id: "not1", kind: "NOT", inputs: ["a"], output: "n1" },
    { id: "not2", kind: "NOT", inputs: ["n1"], output: "y" },
    { id: "lamp", kind: "OUTPUT", inputs: ["y"], output: "y" },
  ],
};

function measure(transitions: Parameters<typeof measureLiveBottleneck>[0]["transitions"]) {
  return measureLiveBottleneck({
    architecture: architectureFromNetlist(inverterNetlist),
    sinkNodes: sinkOutputNodes(inverterNetlist),
    sinkIdFor: () => "y",
    transitions,
  });
}

describe("factoryLiveBridge", () => {
  it("maps scalar netlist topology onto sources, gates and sinks", () => {
    const architecture = architectureFromNetlist(inverterNetlist);
    expect(architecture.nodes).toEqual([
      { id: "in", kind: "source", delayPs: 0 },
      { id: "not1", kind: "gate", delayPs: 80 },
      { id: "not2", kind: "gate", delayPs: 80 },
      { id: "lamp", kind: "sink", delayPs: 0 },
    ]);
    expect(architecture.edges).toEqual([
      { from: "in", to: "not1" },
      { from: "not1", to: "not2" },
      { from: "not2", to: "lamp" },
    ]);
  });

  it("honors explicit gate delayPs over the delay table", () => {
    const architecture = architectureFromNetlist({
      nodes: ["a", "y"],
      gates: [
        { id: "in", kind: "INPUT", inputs: [], output: "a" },
        { id: "slow", kind: "NOT", inputs: ["a"], output: "y", delayPs: 250 },
        { id: "lamp", kind: "OUTPUT", inputs: ["y"], output: "y" },
      ],
    });
    expect(architecture.nodes.find((node) => node.id === "slow")?.delayPs).toBe(250);
  });

  it("reports the net nodes observed by sink gates", () => {
    expect(sinkOutputNodes(inverterNetlist)).toEqual(["y"]);
  });

  it("measures a delivered trace and names the deepest gate as critical path", () => {
    const bottleneck = measure([
      { atPs: 0, node: "a", value: "1" },
      { atPs: 80, node: "n1", value: "0" },
      { atPs: 160, node: "y", value: "1" },
    ]);
    expect(bottleneck).not.toBeNull();
    expect(bottleneck?.reason).toBe("critical-path");
    // Both NOT gates tie at cumulative delay; the first inserted wins deterministically.
    expect(["not1", "not2"]).toContain(bottleneck?.nodeId);
    expect(bottleneck?.itemsPerNs).toBeGreaterThan(0);
  });

  it("labels the bottleneck through labelForNode", () => {
    const bottleneck = measureLiveBottleneck({
      architecture: architectureFromNetlist(inverterNetlist),
      sinkNodes: sinkOutputNodes(inverterNetlist),
      sinkIdFor: () => "y",
      labelForNode: (nodeId) => `Gate ${nodeId}`,
      transitions: [
        { atPs: 0, node: "a", value: "1" },
        { atPs: 160, node: "y", value: "1" },
      ],
    });
    expect(bottleneck?.label).toMatch(/^Gate (not1|not2)$/);
  });

  it("reports contention from X values on a sink transition", () => {
    const bottleneck = measure([
      { atPs: 0, node: "a", value: "1" },
      { atPs: 160, node: "y", value: "X" },
      { atPs: 320, node: "y", value: "X" },
    ]);
    expect(bottleneck?.reason).toBe("contention");
  });

  it("returns null before any execution instead of inventing a diagnosis", () => {
    const empty = measure([]);
    expect(empty).toBeNull();
  });

  it("keeps non-sink transitions out of the delivered count but still measures topology", () => {
    const starved = measure([
      { atPs: 0, node: "a", value: "1" },
      { atPs: 80, node: "n1", value: "0" },
    ]);
    // Events exist but nothing reached a sink → starved diagnosis.
    expect(starved?.reason).toBe("starved");

    const delivered = measure([
      { atPs: 0, node: "a", value: "1" },
      { atPs: 160, node: "y", value: "1" },
    ]);
    expect(delivered?.itemsPerNs).toBeGreaterThan(starved?.itemsPerNs ?? 0);
  });

  it("collapses elaborated subcircuit gates into chip nodes for strategy classification", () => {
    const architecture = architectureFromNetlist({
      nodes: ["a", "stamp-a/y", "stamp-b/y"],
      gates: [
        { id: "in", kind: "INPUT", inputs: [], output: "a" },
        { id: "stamp-a/not", kind: "NOT", inputs: ["a"], output: "stamp-a/y" },
        { id: "stamp-b/not", kind: "NOT", inputs: ["a"], output: "stamp-b/y" },
        { id: "lamp", kind: "OUTPUT", inputs: ["stamp-a/y"], output: "stamp-a/y" },
      ],
    });
    expect(architecture.nodes.filter((node) => node.kind === "chip")).toEqual([
      { id: "chip:stamp-a", kind: "chip", delayPs: 80 },
      { id: "chip:stamp-b", kind: "chip", delayPs: 80 },
    ]);
    expect(architecture.edges).toEqual([
      { from: "in", to: "chip:stamp-a" },
      { from: "in", to: "chip:stamp-b" },
      { from: "chip:stamp-a", to: "lamp" },
    ]);
  });

  it("maps sink-net transitions into delivered Crossroads items", () => {
    const netlist: Netlist = {
      nodes: ["a", "stamp-a/y", "stamp-b/y"],
      gates: [
        { id: "in", kind: "INPUT", inputs: [], output: "a" },
        { id: "stamp-a/not", kind: "NOT", inputs: ["a"], output: "stamp-a/y" },
        { id: "stamp-b/not", kind: "NOT", inputs: ["a"], output: "stamp-b/y" },
        { id: "lamp", kind: "OUTPUT", inputs: ["stamp-a/y"], output: "stamp-a/y" },
      ],
    };
    const probe = probeFactoryCrossroadsLive(
      netlist,
      [40, 80, 120, 160].map((atPs) => ({ atPs, node: "stamp-a/y", value: "1" as const })),
    );
    expect(probe.strategy).toBe("wide-stamp");
    expect(probe.passed).toBe(true);
    expect(probe.measurement?.delivered).toBe(4);
  });

  it("counts every sink attached to one observed net", () => {
    const sharedOutput = "stamp-b/y";
    const netlist: Netlist = {
      nodes: ["a", "stamp-a/y", sharedOutput],
      gates: [
        { id: "in", kind: "INPUT", inputs: [], output: "a" },
        { id: "stamp-a/not", kind: "NOT", inputs: ["a"], output: "stamp-a/y" },
        {
          id: "stamp-b/not",
          kind: "NOT",
          inputs: ["stamp-a/y"],
          output: sharedOutput,
        },
        ...["lamp-a", "lamp-b", "lamp-c", "lamp-d"].map((id) => ({
          id,
          kind: "OUTPUT" as const,
          inputs: [sharedOutput],
          output: sharedOutput,
        })),
      ],
    };

    const probe = probeFactoryCrossroadsLive(netlist, [
      { atPs: 160, node: sharedOutput, value: "1" },
    ]);

    expect(probe.strategy).toBe("deep-reuse");
    expect(probe.measurement?.delivered).toBe(4);
    expect(probe.passed).toBe(true);
  });

  it("recognizes real folded module instances as parallel stamping", () => {
    const moduleId = "crossroads-inverter";
    const netlist = netlistFromCircuit(
      [
        { id: "input", typeId: "C-INPUT", x: 0, y: 6, label: "A" },
        {
          id: "stamp-a",
          typeId: "C-SUBCIRCUIT",
          x: 100,
          y: 0,
          refCircuitId: moduleId,
        },
        {
          id: "stamp-b",
          typeId: "C-SUBCIRCUIT",
          x: 100,
          y: 100,
          refCircuitId: moduleId,
        },
        { id: "lamp", typeId: "C-OUTPUT", x: 280, y: 6, label: "Y" },
      ],
      [
        { id: "fan-a", points: [28, 20, 100, 20] },
        { id: "fan-b", points: [28, 20, 100, 120] },
        { id: "out", points: [220, 20, 280, 20] },
      ],
      {
        [moduleId]: {
          components: [
            { id: "in", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
            { id: "not", typeId: "C-NOT", x: 80, y: 0 },
            { id: "out", typeId: "C-OUTPUT", x: 160, y: 0, label: "Y" },
          ],
          wires: [
            { id: "in-not", points: [28, 14, 80, 14] },
            { id: "not-out", points: [120, 14, 160, 14] },
          ],
        },
      },
    );
    const architecture = architectureFromNetlist(netlist);
    expect(architecture.nodes.filter((node) => node.kind === "chip")).toHaveLength(2);
    expect(architecture.edges.filter((edge) => edge.from === "input")).toHaveLength(2);
    const observed = netlist.gates.find((gate) => gate.id === "lamp")?.inputs[0];
    const probe = probeFactoryCrossroadsLive(
      netlist,
      [40, 80, 120, 160].map((atPs) => ({ atPs, node: observed!, value: "1" as const })),
    );
    expect(probe.passed).toBe(true);
    expect(probe.strategy).toBe("wide-stamp");
  });

  it("recognizes a generated folded module chain as deep reuse", () => {
    const moduleId = "crossroads-inverter-deep";
    const outputs = ["lamp-a", "lamp-b", "lamp-c", "lamp-d"];
    const netlist = netlistFromCircuit(
      [
        { id: "input", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        {
          id: "stamp-a",
          typeId: "C-SUBCIRCUIT",
          x: 100,
          y: 0,
          refCircuitId: moduleId,
        },
        {
          id: "stamp-b",
          typeId: "C-SUBCIRCUIT",
          x: 260,
          y: 0,
          refCircuitId: moduleId,
        },
        ...outputs.map((id, index) => ({
          id,
          typeId: "C-OUTPUT" as const,
          x: 440,
          y: index * 40,
          label: "Y",
        })),
      ],
      [
        {
          id: "input-a",
          points: [],
          start: { componentId: "input", pinId: "y" },
          end: { componentId: "stamp-a", pinId: "a" },
        },
        {
          id: "a-b",
          points: [],
          start: { componentId: "stamp-a", pinId: "y" },
          end: { componentId: "stamp-b", pinId: "a" },
        },
        ...outputs.map((id) => ({
          id: `b-${id}`,
          points: [],
          start: { componentId: "stamp-b", pinId: "y" },
          end: { componentId: id, pinId: "a" },
        })),
      ],
      {
        [moduleId]: {
          components: [
            { id: "in", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
            { id: "not", typeId: "C-NOT", x: 80, y: 0 },
            { id: "out", typeId: "C-OUTPUT", x: 160, y: 0, label: "Y" },
          ],
          wires: [
            {
              id: "in-not",
              points: [],
              start: { componentId: "in", pinId: "y" },
              end: { componentId: "not", pinId: "a" },
            },
            {
              id: "not-out",
              points: [],
              start: { componentId: "not", pinId: "y" },
              end: { componentId: "out", pinId: "a" },
            },
          ],
        },
      },
    );
    const architecture = architectureFromNetlist(netlist);
    expect(architecture.nodes.filter((node) => node.kind === "chip")).toHaveLength(2);
    expect(architecture.edges.filter((edge) => edge.from === "input")).toEqual([
      { from: "input", to: "chip:stamp-a" },
    ]);
    expect(architecture.edges).toContainEqual({ from: "chip:stamp-a", to: "chip:stamp-b" });
    const observed = netlist.gates.find((gate) => gate.id === "lamp-a")?.inputs[0];
    const probe = probeFactoryCrossroadsLive(
      netlist,
      [40, 80, 120, 160].map((atPs) => ({ atPs, node: observed!, value: "1" as const })),
    );
    expect(probe.strategy).toBe("deep-reuse");
    expect(probe.passed).toBe(true);
    expect(probe.measurement?.delivered).toBe(16);
  });

  it("builds an architecture from a flat packed netlist with op-class delays", () => {
    const flat = {
      version: "flat-packed-netlist-v2",
      nodes: [
        { id: "main.a", width: 1 },
        { id: "main.y", width: 1 },
      ],
      gates: [
        { id: "main.g_in", kind: "input", output: "main.a", value: { width: 1, bits: ["0"] } },
        {
          id: "main.g_not",
          kind: "unary",
          op: "not",
          input: "main.a",
          output: "main.y",
          delayPs: 90,
        },
      ],
      sourceMap: { gates: {}, nodes: {} },
    } as const;
    const architecture = architectureFromPackedFlat(flat);
    expect(architecture.nodes).toEqual([
      { id: "main.g_in", kind: "source", delayPs: 0 },
      { id: "main.g_not", kind: "gate", delayPs: 90 },
    ]);
    expect(architecture.edges).toEqual([{ from: "main.g_in", to: "main.g_not" }]);
  });

  it("falls back to the simulator delay table for packed ops without explicit delays", () => {
    const flat = {
      version: "flat-packed-netlist-v2",
      nodes: [
        { id: "main.a", width: 4 },
        { id: "main.b", width: 4 },
        { id: "main.y", width: 4 },
      ],
      gates: [
        {
          id: "g_in",
          kind: "input",
          output: "main.a",
          value: { width: 4, bits: ["0", "0", "0", "0"] },
        },
        {
          id: "g_and",
          kind: "binary",
          op: "and",
          left: "main.a",
          right: "main.b",
          output: "main.y",
        },
      ],
      sourceMap: { gates: {}, nodes: {} },
    } as const;
    const architecture = architectureFromPackedFlat(flat);
    expect(architecture.nodes.find((node) => node.id === "g_and")?.delayPs).toBe(120);
  });

  it("produces a deterministic measurement for save/reload parity", () => {
    const first = measure([
      { atPs: 0, node: "a", value: "1" },
      { atPs: 160, node: "y", value: "1" },
    ]);
    const restored = JSON.parse(JSON.stringify(first));
    expect(
      measure([
        { atPs: 0, node: "a", value: "1" },
        { atPs: 160, node: "y", value: "1" },
      ]),
    ).toEqual(restored);
  });
});
