import { describe, expect, it } from "vitest";
import { parseLogisimProject } from "@signal-foundry/logisim-compat";
import { exportStudioCircuitAsLogisim } from "./studioLogisimExport";

describe("native Logisim export", () => {
  it("round-trips every native compatibility primitive with deterministic mappings", () => {
    const typeIds = [
      "C-INPUT",
      "C-OUTPUT",
      "C-AND",
      "C-OR",
      "C-NOT",
      "C-XOR",
      "C-NAND",
      "C-NOR",
      "C-XNOR",
      "C-BUF",
      "C-MUX2",
      "C-CLOCK",
      "C-LED",
      "C-PROBE",
      "C-REGISTER",
      "C-JKFF",
      "C-SR",
      "C-TRI",
      "C-DEMUX",
      "C-COMPARATOR",
      "C-ADDER",
      "C-ODDPARITY",
      "C-TUNNEL",
      "C-COUNTER",
      "C-SHIFTREG4",
      "C-ROM4",
      "C-RAM8",
      "C-SPLITTER",
      "C-BITEXTENDER",
      "C-PLA4",
    ] as const;
    const components = typeIds.map((typeId, index) => ({
      id: typeId,
      typeId,
      x: 100 + index * 20,
      y: 100,
      label: typeId === "C-TUNNEL" ? "BUS" : typeId,
    }));
    const result = exportStudioCircuitAsLogisim("Primitive corpus", "main", components, []);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const reparsed = parseLogisimProject(result.xml);
    expect(reparsed.ok).toBe(true);
    if (!reparsed.ok) return;
    expect(
      reparsed.project.circuits[0]?.components.map((component) => component.mapping.typeId),
    ).toEqual([...typeIds]);
    expect(
      reparsed.project.circuits[0]?.components.every(
        (component) => component.mapping.classification === "equivalent",
      ),
    ).toBe(true);
  });

  it("exports the supported studio scalar subset and preserves bent wires", () => {
    const result = exportStudioCircuitAsLogisim(
      "Demo",
      "main",
      [
        { id: "a", typeId: "C-INPUT", x: 200, y: 94, label: "A" },
        { id: "g", typeId: "C-XOR", x: 256, y: 96 },
        { id: "y", typeId: "C-OUTPUT", x: 400, y: 102, label: "Y" },
      ],
      [{ id: "w", points: [228, 108, 242, 108, 242, 108, 256, 108] }],
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.xml).toMatch(/<project/);
    expect(result.xml.match(/<wire\b/g)).toHaveLength(3);
    const reparsed = parseLogisimProject(result.xml);
    expect(reparsed.ok).toBe(true);
    if (!reparsed.ok) return;
    expect(reparsed.project.circuits[0]?.components.map((c) => c.mapping.typeId)).toEqual([
      "C-INPUT",
      "C-XOR",
      "C-OUTPUT",
    ]);
    expect(reparsed.project.circuits[0]?.wires).toHaveLength(3);
  });

  it("blocks an unmapped studio primitive instead of exporting a semantic lie", () => {
    const result = exportStudioCircuitAsLogisim(
      "Demo",
      "main",
      [{ id: "future", typeId: "C-CODE", x: 10, y: 10 }],
      [],
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issues[0]?.code).toBe("unsupported-component");
  });
});
