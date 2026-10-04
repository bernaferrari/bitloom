import { describe, expect, it } from "vitest";
import {
  circuitDownloadStem,
  circuitFileDocument,
  circuitPartsSnapshot,
  importedCircuitSnapshot,
  parseCircuitFile,
  starlarkGeneratedComponents,
  starlarkWiresFromPoints,
} from "./studioCircuitExport";

describe("studio circuit export leftover", () => {
  it("snapshots parts and wraps a file document", () => {
    const parts = circuitPartsSnapshot(
      [{ typeId: "C-AND", x: 8, y: 16, label: "A", variant: "default" }],
      [{ points: [0, 0, 10, 0] }],
    );
    expect(parts.components[0]).toEqual({
      typeId: "C-AND",
      x: 8,
      y: 16,
      label: "A",
      variant: "default",
    });
    expect(parts.wires[0]?.points).toEqual([0, 0, 10, 0]);
    expect(circuitFileDocument("Demo", "main", parts.components, parts.wires).format).toBe(
      "circuit-studio-circuit@1",
    );
  });

  it("pairs starlark point arrays and stems download names", () => {
    expect(starlarkWiresFromPoints([{ points: [0, 0, 10, 8] }])).toEqual([
      {
        points: [
          { x: 0, y: 0 },
          { x: 10, y: 8 },
        ],
      },
    ]);
    expect(starlarkWiresFromPoints([{ points: [0, 0] }])).toEqual([]);
    expect(circuitDownloadStem("My Circuit")).toBe("my-circuit");
    expect(circuitDownloadStem("   ")).toBe("circuit");
    expect(circuitDownloadStem("Adder / 8:bit")).toBe("adder---8-bit");
    expect(
      starlarkGeneratedComponents([
        { id: "c1", typeId: "C-AND", x: 1, y: 2, label: "A", rotation: 90 },
      ]),
    ).toEqual([{ id: "c1", typeId: "C-AND", x: 1, y: 2, label: "A", rotation: 90 }]);
    expect(
      importedCircuitSnapshot({
        components: [{ typeId: "C-NOT", x: 4, y: 8 }],
        wires: [{ points: [0, 0, 1, 0] }],
      }),
    ).toEqual({
      components: [
        {
          id: "imp_0",
          typeId: "C-NOT",
          x: 4,
          y: 8,
          rotation: 0,
          label: "",
          variant: "default",
          zIndex: 0,
        },
      ],
      wires: [{ id: "impw_0", points: [0, 0, 1, 0] }],
    });
  });

  it("keeps rotated code and bus wiring intact through a portable file", () => {
    const source = {
      components: [
        {
          typeId: "C-CODE",
          x: 40,
          y: 60,
          rotation: 90 as const,
          label: "Increment",
          code: "def run(A):\n    return A + 1",
          inputValue: "10XZ",
          layerId: "L1",
          locked: true,
          zIndex: 7,
        },
      ],
      wires: [
        {
          points: [20, 60, 40, 60],
          bitWidth: 4,
          label: "DATA",
          layerId: "L1",
          busTap: { sourceWidth: 8, offset: 2, width: 4 },
        },
      ],
    };
    const file = circuitFileDocument("CPU", "Main", source.components, source.wires);
    const reopened = parseCircuitFile(JSON.stringify(file));
    expect(reopened.components[0]).toMatchObject(source.components[0]!);
    expect(reopened.wires[0]).toMatchObject(source.wires[0]!);
    source.wires[0]!.points[0] = 999;
    expect(reopened.wires[0]?.points[0]).toBe(20);
  });

  it("rejects unrelated or damaged JSON before it can replace a circuit", () => {
    for (const data of [
      null,
      {},
      { components: "oops" },
      { components: [{ typeId: "C-NOT", x: "4", y: 8 }] },
      { components: [], wires: [{ points: [0, 0, 1] }] },
      { format: "future", components: [] },
    ]) {
      expect(() => parseCircuitFile(JSON.stringify(data))).toThrow();
    }
    expect(parseCircuitFile('{"components":[],"wires":[]}').components).toEqual([]);
  });
});
