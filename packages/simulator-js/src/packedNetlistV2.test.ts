import { describe, expect, it } from "vitest";
import { elaboratePackedNetlistV2, type HierarchicalPackedNetlistV2 } from "./packedNetlistV2";

const hierarchy: HierarchicalPackedNetlistV2 = {
  version: "packed-netlist-v2", top: "top", modules: {
    top: { nodes: [{ id: "a", width: 4 }, { id: "y", width: 4 }], gates: [], instances: [{ id: "u0", module: "invert", connections: { A: "a", Y: "y" } }] },
    invert: { nodes: [{ id: "a", width: 4 }, { id: "y", width: 4 }], ports: { A: { node: "a", direction: "input" }, Y: { node: "y", direction: "output" } }, gates: [{ id: "not", kind: "not", inputs: ["a"], output: "y" }] },
  },
};

describe("packed-netlist-v2 hierarchy", () => {
  it("elaborates stable ids, widths, and source maps", () => {
    const flat = elaboratePackedNetlistV2(hierarchy);
    expect(flat.nodes).toEqual([{ id: "top.a", width: 4 }, { id: "top.y", width: 4 }]);
    expect(flat.gates[0]).toMatchObject({ id: "top/u0/not", inputs: ["top.a"], output: "top.y" });
    expect(flat.sourceMap["top/u0/not"]).toEqual({ module: "invert", instancePath: "top/u0", localId: "not" });
  });
  it("rejects implicit port resizing", () => {
    const invalid = structuredClone(hierarchy) as { modules: { top: { nodes: { width: number }[] } } };
    invalid.modules.top!.nodes[0]!.width = 8;
    expect(() => elaboratePackedNetlistV2(invalid)).toThrow(/width mismatch/);
  });
});
