import { describe, expect, it } from "vitest";
import { elaboratePackedNetlistV2, parseHierarchicalPackedNetlistV2, type HierarchicalPackedNetlistV2 } from "./packedNetlistV2";

const hierarchy: HierarchicalPackedNetlistV2 = {
  version: "packed-netlist-v2",
  top: "top",
  modules: {
    top: {
      nodes: [{ id: "a", width: 4 }, { id: "y", width: 4 }],
      gates: [],
      instances: [{ id: "u0", module: "invert", connections: { A: "a", Y: "y" } }],
    },
    invert: {
      nodes: [{ id: "a", width: 4 }, { id: "y", width: 4 }],
      ports: { A: { node: "a", direction: "input" }, Y: { node: "y", direction: "output" } },
      gates: [{ id: "not_gate", kind: "unary", op: "not", input: "a", output: "y", delayPs: 2 }],
    },
  },
};

describe("packed-netlist-v2 hierarchy", () => {
  it("strictly parses and elaborates stable ids, aliases, and provenance", () => {
    const flat = elaboratePackedNetlistV2(hierarchy);
    expect(flat.nodes).toEqual([{ id: "top.a", width: 4 }, { id: "top.y", width: 4 }]);
    expect(flat.gates[0]).toMatchObject({ id: "top/u0/not_gate", kind: "unary", input: "top.a", output: "top.y" });
    expect(flat.sourceMap.gates["top/u0/not_gate"]).toEqual({ module: "invert", instancePath: "top/u0", localId: "not_gate" });
    expect(flat.sourceMap.nodes["top.a"]).toEqual([
      { module: "top", instancePath: "top", localId: "a" },
      { module: "invert", instancePath: "top/u0", localId: "a" },
    ]);
  });

  it.each([
    ["unknown document fields", { ...hierarchy, surprise: true }, /unknown field/],
    ["unsafe identifiers", { ...hierarchy, top: "top/root" }, /must match/],
    ["extra instance connections", (() => { const value = structuredClone(hierarchy); value.modules.top!.instances![0]!.connections.EXTRA = "a"; return value; })(), /connection set mismatch/],
    ["implicit resizing", (() => { const value = structuredClone(hierarchy); value.modules.top!.nodes[0]!.width = 8; return value; })(), /width mismatch/],
    ["undeclared port nodes", (() => { const value = structuredClone(hierarchy); value.modules.invert!.ports!.A!.node = "missing"; return value; })(), /undeclared packed port node/],
    ["negative delays", (() => { const value = structuredClone(hierarchy); (value.modules.invert!.gates[0] as { delayPs?: number }).delayPs = -1; return value; })(), /non-negative integer/],
    ["recursive modules", {
      version: "packed-netlist-v2", top: "loop", modules: {
        loop: { nodes: [], gates: [], instances: [{ id: "again", module: "loop", connections: {} }] },
      },
    }, /recursive packed module/],
  ])("rejects %s", (_name, value, error) => {
    expect(() => parseHierarchicalPackedNetlistV2(value)).toThrow(error as RegExp);
  });

  it("validates operation-specific result and control widths", () => {
    const invalid = {
      version: "packed-netlist-v2",
      top: "top",
      modules: {
        top: {
          nodes: [{ id: "a", width: 4 }, { id: "b", width: 4 }, { id: "select", width: 2 }, { id: "y", width: 4 }],
          gates: [{ id: "mux", kind: "mux", whenZero: "a", whenOne: "b", select: "select", output: "y" }],
        },
      },
    };
    expect(() => parseHierarchicalPackedNetlistV2(invalid)).toThrow(/select width must be 1/);
  });

  it("models multi-output and stateful gates without positional port ambiguity", () => {
    const parsed = parseHierarchicalPackedNetlistV2({
      version: "packed-netlist-v2",
      top: "top",
      modules: {
        top: {
          nodes: [
            { id: "bus", width: 4 }, { id: "hi", width: 2 }, { id: "lo", width: 2 },
            { id: "clock", width: 1 }, { id: "reset", width: 1 }, { id: "enable", width: 1 }, { id: "count", width: 4 },
          ],
          gates: [
            { id: "split", kind: "split", input: "bus", outputs: ["hi", "lo"] },
            { id: "counter", kind: "counter", clock: "clock", reset: "reset", enable: "enable", output: "count" },
          ],
        },
      },
    });
    expect(parsed.modules.top!.gates.map((gate) => gate.kind)).toEqual(["split", "counter"]);
  });

  it("rejects RAM allocations before parsing initial cells", () => {
    const invalid = {
      version: "packed-netlist-v2",
      top: "top",
      modules: {
        top: {
          nodes: [
            { id: "address", width: 16 }, { id: "data", width: 4096 },
            { id: "write_enable", width: 1 }, { id: "clock", width: 1 }, { id: "read", width: 4096 },
          ],
          gates: [{ id: "memory", kind: "ram", address: "address", writeData: "data", writeEnable: "write_enable", clock: "clock", readData: "read", addressWidth: 16, dataWidth: 4096 }],
        },
      },
    };
    expect(() => parseHierarchicalPackedNetlistV2(invalid)).toThrow(/memory bits/);
  });
});
