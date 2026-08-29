import { describe, expect, it } from "vitest";
import { PACKED_KERNEL_V2_CAPABILITIES, supportsSimulationV2 } from "./v2Capabilities";

describe("SimulationContractV2 capability negotiation", () => {
  it("accepts the proven operator, state, and untimed hierarchical netlist profiles", () => {
    expect(
      supportsSimulationV2(PACKED_KERNEL_V2_CAPABILITIES, {
        profiles: ["packed-operators-v1", "packed-state-v1", "packed-netlist-v1"],
        operations: ["and", "decoder", "resolve"],
        width: 4096,
        memoryBits: 1_048_576,
        provenance: true,
        sequential: true,
        memory: true,
        hierarchy: true,
        timing: "transport",
      }),
    ).toEqual({ supported: true, missing: [] });
  });

  it("still rejects unproven explanation capabilities", () => {
    expect(
      supportsSimulationV2(PACKED_KERNEL_V2_CAPABILITIES, {
        profiles: ["packed-netlist-v1"],
        width: 8,
        timing: "transport",
        hierarchy: true,
        explanation: true,
      }),
    ).toEqual({
      supported: false,
      missing: ["explanation"],
    });
  });

  it("rejects invalid or over-limit value and memory sizes", () => {
    expect(
      supportsSimulationV2(PACKED_KERNEL_V2_CAPABILITIES, {
        profiles: ["packed-state-v1"],
        width: 4097,
        memoryBits: 1_048_577,
      }).missing,
    ).toEqual(["width", "memoryBits"]);
  });
});
