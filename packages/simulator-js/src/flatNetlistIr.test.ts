import { describe, expect, it } from "vitest";
import { parseFlatNetlistV1 } from "./flatNetlistIr";

const valid = {
  version: "flat-netlist-v1",
  signalModel: "scalar-four-state",
  name: "inverter",
  netlist: {
    nodes: ["a", "y"],
    gates: [
      { id: "a", kind: "INPUT", inputs: [], output: "a", drive: "0" },
      { id: "not", kind: "NOT", inputs: ["a"], output: "y" },
    ],
  },
};

describe("flat-netlist-v1 schema", () => {
  it("accepts a typed scalar four-state netlist", () => {
    expect(parseFlatNetlistV1(valid).name).toBe("inverter");
  });

  it("rejects undeclared nodes, duplicate gates, and multi-bit claims", () => {
    expect(() =>
      parseFlatNetlistV1({
        ...valid,
        netlist: {
          ...valid.netlist,
          gates: [
            ...valid.netlist.gates,
            { id: "not", kind: "BUF", inputs: ["missing"], output: "y" },
          ],
        },
      }),
    ).toThrow(/duplicate/);
    expect(() =>
      parseFlatNetlistV1({
        ...valid,
        netlist: {
          ...valid.netlist,
          gates: [{ id: "buffer", kind: "BUF", inputs: ["missing"], output: "y" }],
        },
      }),
    ).toThrow(/undeclared/);
    expect(() => parseFlatNetlistV1({ ...valid, signalModel: "multi-bit-four-state" })).toThrow(
      /scalar four-state/,
    );
  });
});
