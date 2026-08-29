import { describe, expect, it } from "vitest";
import {
  circuitDownloadStem,
  circuitFileDocument,
  circuitPartsSnapshot,
  importedCircuitSnapshot,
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
    expect(circuitDownloadStem("   ")).toBe("-");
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
});
