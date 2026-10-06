import { describe, expect, it } from "vitest";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { PackedEngineV2 } from "@signal-foundry/simulator-js";
import { buildPackedStudioNetlist } from "./packedStudioNetlist";

const parts: YComponent[] = [
  {
    id: "source" as YComponent["id"],
    typeId: "C-BUS8-INPUT",
    x: 0,
    y: 0,
    rotation: 0,
    label: "Source",
    layerId: "L0",
  },
  {
    id: "sink" as YComponent["id"],
    typeId: "C-BUS8-OUTPUT",
    x: 200,
    y: 0,
    rotation: 0,
    label: "Sink",
    layerId: "L0",
  },
];
const wire = (id: string, points: number[], layerId = "L0"): YWire => ({
  id: id as YWire["id"],
  points,
  bitWidth: 8,
  layerId,
});

function value(components: YComponent[], wires: YWire[]) {
  const result = buildPackedStudioNetlist(components, wires);
  if (!result?.ok) throw new Error("Valid eight-bit floors must compile");
  const engine = new PackedEngineV2(result.build.flat);
  engine.setInput(result.build.inputGateByComponent.source!, {
    width: 8,
    bits: ["1", "0", "1", "0", "0", "1", "0", "1"],
  });
  return engine.settle().values[result.build.nodeByComponentPin["sink.a"]!]!.bits.join("");
}

describe("legacy packed floors and crossing geometry", () => {
  it("does not connect coincident terminals across floors", () => {
    const components = [parts[0]!, { ...parts[1]!, layerId: "L1" }];
    expect(
      value(components, [wire("left", [72, 16, 120, 16]), wire("right", [120, 16, 200, 16], "L1")]),
    ).toBe("ZZZZZZZZ");
    expect(value(parts, [wire("left", [72, 16, 120, 16]), wire("right", [120, 16, 200, 16])])).toBe(
      "10100101",
    );
  });

  it("does not connect coincident routed bends without a junction", () => {
    expect(
      value(parts, [
        wire("left", [72, 16, 120, 16, 120, 80]),
        wire("right", [120, -40, 120, 16, 200, 16]),
      ]),
    ).toBe("ZZZZZZZZ");
  });

  it("respects saved endpoint identity for an intentional cross-floor lead", () => {
    const components = [parts[0]!, { ...parts[1]!, layerId: "L1" }];
    expect(
      value(components, [
        {
          ...wire("lead", [72, 16, 200, 16]),
          start: { componentId: parts[0]!.id, pinId: "y", role: "source" },
          end: { componentId: parts[1]!.id, pinId: "a", role: "target" },
        },
      ]),
    ).toBe("10100101");
  });
});
