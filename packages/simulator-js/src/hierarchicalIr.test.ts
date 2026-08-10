import { describe, expect, it } from "vitest";
import { elaborateHierarchicalNetlist } from "./hierarchicalIr";

describe("hierarchical-netlist-v1 elaboration", () => {
  it("maps child ports while namespacing internal nodes and gate ids", () => {
    const flat = elaborateHierarchicalNetlist({
      version: "hierarchical-netlist-v1",
      top: "top",
      modules: {
        top: {
          nodes: ["a", "y"],
          gates: [{ id: "a", kind: "INPUT", inputs: [], output: "a", drive: "0" }],
          instances: [{ id: "child", module: "inv", connections: { A: "a", Y: "y" } }],
        },
        inv: {
          nodes: ["a", "n", "y"],
          ports: { A: "a", Y: "y" },
          gates: [
            { id: "not", kind: "NOT", inputs: ["a"], output: "n" },
            { id: "out", kind: "BUF", inputs: ["n"], output: "y" },
          ],
        },
      },
    });
    expect(flat.nodes).toEqual(["top.a", "top.y", "top/child.n"]);
    expect(flat.gates.map(({ id, inputs, output }) => ({ id, inputs, output }))).toEqual([
      { id: "top/a", inputs: [], output: "top.a" },
      { id: "top/child/not", inputs: ["top.a"], output: "top/child.n" },
      { id: "top/child/out", inputs: ["top/child.n"], output: "top.y" },
    ]);
  });
});
