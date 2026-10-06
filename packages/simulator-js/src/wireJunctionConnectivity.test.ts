import { describe, expect, it } from "vitest";
import { JsEngine, netlistFromCircuit } from "./engine";

const parts = [
  { id: "source", typeId: "C-INPUT", x: 0, y: 0, layerId: "L0" },
  { id: "sink", typeId: "C-OUTPUT", x: 200, y: 0, layerId: "L0" },
];

function sinkValue(
  components: Parameters<typeof netlistFromCircuit>[0],
  wires: Parameters<typeof netlistFromCircuit>[1],
): string {
  const netlist = netlistFromCircuit(components, wires);
  const engine = new JsEngine(netlist);
  engine.setInput("source", "1");
  engine.settle();
  return engine.get(netlist.gates.find((gate) => gate.id === "sink")!.output);
}

describe("wire identities and organizational floors", () => {
  it("conducts a junction chain through a segment with no component endpoint", () => {
    const wires = [
      {
        id: "start",
        points: [28, 14, 70, 14],
        start: { componentId: "source", pinId: "y" },
        junctionIds: ["left"],
      },
      { id: "middle", points: [70, 14, 150, 14], junctionIds: ["left", "right"] },
      {
        id: "end",
        points: [150, 14, 200, 14],
        end: { componentId: "sink", pinId: "a" },
        junctionIds: ["right"],
      },
    ];
    expect(sinkValue(parts, wires)).toBe("1");
    expect(
      sinkValue(
        parts,
        wires.map((wire) => ({ ...wire, junctionIds: [] })),
      ),
    ).toBe("X");
  });

  it("includes legacy terminal anchors in explicit junctions", () => {
    const wires = [
      { id: "start", points: [28, 14, 70, 14], junctionIds: ["join"] },
      { id: "end", points: [150, 14, 200, 14], junctionIds: ["join"] },
    ];
    expect(sinkValue(parts, wires)).toBe("1");
    expect(
      sinkValue(
        parts,
        wires.map((wire) => ({ ...wire, junctionIds: [] })),
      ),
    ).toBe("X");
  });

  it("does not infer a legacy connection to a coincident pin on another floor", () => {
    const components = [parts[0]!, { ...parts[1]!, layerId: "L1" }];
    expect(sinkValue(components, [{ id: "wire", points: [28, 14, 200, 14], layerId: "L0" }])).toBe(
      "X",
    );
    // Saved endpoint identity is an intentional cross-floor logical lead.
    expect(
      sinkValue(components, [
        {
          id: "wire",
          points: [28, 14, 200, 14],
          layerId: "L0",
          start: { componentId: "source", pinId: "y" },
          end: { componentId: "sink", pinId: "a" },
        },
      ]),
    ).toBe("1");
  });

  it("keeps legacy logical via coupling explicit across floors", () => {
    const components = [
      parts[0]!,
      { id: "via", typeId: "C-VIA", x: 88, y: 2, layerId: "L0" },
      { ...parts[1]!, layerId: "L1" },
    ];
    expect(
      sinkValue(components, [
        { id: "top", points: [28, 14, 100, 14], layerId: "L0" },
        { id: "upper", points: [100, 14, 200, 14], layerId: "L1" },
      ]),
    ).toBe("1");
  });

  it("keeps crossing route vertices electrically separate without saved junction identity", () => {
    expect(
      sinkValue(parts, [
        { id: "start", points: [28, 14, 100, 14, 100, 80] },
        { id: "end", points: [100, -40, 100, 14, 200, 14] },
      ]),
    ).toBe("X");
  });
});
