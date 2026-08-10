import { createPackedLogicValue } from "@signal-foundry/core";
import { describe, expect, it } from "vitest";
import { elaboratePackedNetlistV2 } from "./packedNetlistV2";
import { PackedTimedEngineV2 } from "./packedTimedEngineV2";

const bits = (value: string) => createPackedLogicValue([...value] as ("0" | "1" | "X" | "Z")[]);

describe("PackedTimedEngineV2", () => {
  it("retains a pulse shorter than the gate transport delay", () => {
    const flat = elaboratePackedNetlistV2({
      version: "packed-netlist-v2", top: "top", modules: { top: {
        nodes: [{ id: "a", width: 2 }, { id: "y", width: 2 }],
        gates: [
          { id: "source", kind: "input", output: "a", value: { width: 2, bits: ["0", "0"] } },
          { id: "invert", kind: "unary", op: "not", input: "a", output: "y", delayPs: 10 },
        ],
      } },
    });
    const engine = new PackedTimedEngineV2(flat);
    engine.scheduleInput("top/source", bits("11"), 5);
    engine.scheduleInput("top/source", bits("00"), 8);
    const result = engine.settleTimed();
    expect(result.transitions.filter((event) => event.node === "top.y").map((event) => [event.timePs, event.value.bits.join("")]))
      .toEqual([[10, "11"], [15, "00"], [18, "11"]]);
  });

  it("resolves simultaneous drivers atomically", () => {
    const flat = elaboratePackedNetlistV2({
      version: "packed-netlist-v2", top: "top", modules: { top: {
        nodes: [{ id: "bus", width: 1 }],
        gates: [
          { id: "left", kind: "input", output: "bus", value: { width: 1, bits: ["0"] } },
          { id: "right", kind: "input", output: "bus", value: { width: 1, bits: ["1"] } },
        ],
      } },
    });
    const result = new PackedTimedEngineV2(flat).settleTimed();
    expect(result.transitions).toHaveLength(1);
    expect(result.transitions[0]?.value.bits).toEqual(["X"]);
    expect(result.resolution["top.bus"]?.[0]).toMatchObject({ classification: "contention" });
  });
});
