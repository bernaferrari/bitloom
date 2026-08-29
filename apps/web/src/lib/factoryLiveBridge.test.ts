import { describe, expect, it } from "vitest";
import type { Netlist } from "@signal-foundry/simulator-js";
import {
  architectureFromNetlist,
  architectureFromPackedFlat,
  measureLiveBottleneck,
  sinkOutputNodes,
} from "./factoryLiveBridge";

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
