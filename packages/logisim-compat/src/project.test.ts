import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { exportLogisimProject } from "./export";
import { parseCircXml } from "./parse";
import { parseLogisimProject } from "./project";

function fixture(name: string): string {
  return readFileSync(fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url)), "utf8");
}

describe("typed Logisim project IR", () => {
  it("preserves multi-circuit ownership, attributes, rotation, width, and subcircuit references", () => {
    const result = parseLogisimProject(fixture("multi-circuit.circ"));
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.project.mainCircuit).toBe("main");
    expect(result.project.circuits.map((circuit) => circuit.name)).toEqual(["main", "child"]);
    const main = result.project.circuits[0]!;
    const child = result.project.circuits[1]!;
    expect(main.components).toHaveLength(2);
    expect(child.components).toHaveLength(2);
    expect(main.components[0]).toMatchObject({
      name: "Pin",
      bitWidth: 8,
      facing: "east",
      rotationDegrees: 0,
      label: "INPUT",
      location: { x: 10, y: 10 },
    });
    expect(main.components[1]).toMatchObject({
      name: "child",
      subcircuitRef: "child",
      rotationDegrees: 135,
    });
    expect(child.components[0]).toMatchObject({
      name: "AND Gate",
      bitWidth: 8,
      rotationDegrees: 90,
    });
    expect(child.components[1]?.mapping.typeId).toBe("C-OUTPUT");
  });

  it("retains explicit wire segments and derives endpoint topology per circuit", () => {
    const result = parseLogisimProject(fixture("multi-circuit.circ"));
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const main = result.project.circuits[0]!;
    const child = result.project.circuits[1]!;
    expect(main.wires.map((wire) => [wire.from, wire.to])).toEqual([
      [
        { x: 10, y: 10 },
        { x: 40, y: 10 },
      ],
      [
        { x: 40, y: 10 },
        { x: 80, y: 10 },
      ],
    ]);
    expect(main.topology.nets).toHaveLength(1);
    expect(main.topology.nets[0]?.wireIds).toHaveLength(2);
    expect(main.topology.nodes.find((node) => node.point.x === 40)?.wireIds).toHaveLength(2);
    expect(child.topology.nets).toHaveLength(1);
    expect(child.topology.nets[0]?.wireIds).toHaveLength(1);
  });

  it("limits compatibility placeables to main while retaining ownership on all report items", () => {
    const report = parseCircXml(fixture("multi-circuit.circ"));
    expect(report.ok).toBe(true);
    expect(report.project?.circuits).toHaveLength(2);
    expect(report.items.filter((item) => item.kind === "component")).toHaveLength(4);
    expect(
      report.items.every(
        (item) =>
          item.circuitName !== undefined ||
          (item.circuitId === undefined && (item.kind === "metadata" || item.kind === "unknown")),
      ),
    ).toBe(true);
    expect(report.placeables.length).toBe(3);
    expect(report.placeables.every((item) => item.circuitName === "main")).toBe(true);
    expect(report.placeables.some((item) => item.name === "AND Gate")).toBe(false);
  });

  it("preserves exact raw XML for unknown components, children, wires, and project elements", () => {
    const xml = fixture("opaque-payload.circ");
    const result = parseLogisimProject(xml);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const circuit = result.project.circuits[0]!;
    const unknown = circuit.components[0]!;
    expect(unknown.mapping.classification).toBe("unsupported");
    expect(unknown.source.rawXml).toContain(
      '<future-data encoding="base64"><![CDATA[A<&B]]></future-data>',
    );
    expect(unknown.attributes.secret).toBe("keep & restore");
    expect(unknown.opaqueChildren[0]?.rawXml).toBe(
      '<future-data encoding="base64"><![CDATA[A<&B]]></future-data>',
    );
    expect(circuit.wires[0]?.source.rawXml).toBe('<wire from="bad" to="(10,10)"/>');
    expect(circuit.opaqueElements[0]?.rawXml).toBe(
      '<custom-widget value="preserve"><blob>001101</blob></custom-widget>',
    );
    expect(result.project.opaqueElements[0]?.rawXml).toBe(
      '<future-project-data mode="strict"><entry key="x"/></future-project-data>',
    );
    const report = parseCircXml(xml);
    expect(report.preservedUnknownXml).toContain(unknown.source.rawXml);
  });

  it("rejects malformed structure and undeclared entities", () => {
    const mismatched = parseLogisimProject('<project><circuit name="main"></project>');
    expect(mismatched.ok).toBe(false);
    if (!mismatched.ok) expect(mismatched.errors[0]).toMatch(/does not match/i);
    const entity = parseLogisimProject(
      '<project><circuit name="main"><a name="x" val="&unknown;"/></circuit></project>',
    );
    expect(entity.ok).toBe(false);
    if (!entity.ok) expect(entity.errors[0]).toMatch(/entity/i);
    const unescaped = parseLogisimProject(
      '<project><circuit name="main"><a name="x" val="a & b"/></circuit></project>',
    );
    expect(unescaped.ok).toBe(false);
    if (!unescaped.ok) expect(unescaped.errors[0]).toMatch(/ampersand/i);

    const deeplyNested = `<project><circuit name="main">${"<x>".repeat(257)}${"</x>".repeat(257)}</circuit></project>`;
    const depth = parseLogisimProject(deeplyNested);
    expect(depth.ok).toBe(false);
    if (!depth.ok) expect(depth.errors[0]).toMatch(/nesting depth/i);
  });
});

describe("supported-subset Logisim exporter", () => {
  it("round-trips circuit ownership, component semantics, attributes, references, and wires", () => {
    const imported = parseLogisimProject(fixture("supported-roundtrip.circ"));
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    const exported = exportLogisimProject(imported.project);
    expect(exported.ok).toBe(true);
    if (!exported.ok) return;
    const reparsed = parseLogisimProject(exported.xml);
    expect(reparsed.ok).toBe(true);
    if (!reparsed.ok) return;

    expect(reparsed.project.mainCircuit).toBe(imported.project.mainCircuit);
    expect(reparsed.project.circuits.map((circuit) => circuit.name)).toEqual(
      imported.project.circuits.map((circuit) => circuit.name),
    );
    expect(
      reparsed.project.circuits.map((circuit) =>
        circuit.components.map((component) => component.name),
      ),
    ).toEqual(
      imported.project.circuits.map((circuit) =>
        circuit.components.map((component) => component.name),
      ),
    );
    expect(reparsed.project.circuits[0]?.components[2]?.subcircuitRef).toBe("child");
    expect(reparsed.project.circuits[1]?.components[1]?.mapping.typeId).toBe("C-OUTPUT");
    expect(reparsed.project.circuits.map((circuit) => circuit.wires.length)).toEqual([2, 1]);
  });

  it("fails closed with precise issues for opaque and unsupported data", () => {
    const imported = parseLogisimProject(fixture("opaque-payload.circ"));
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    const exported = exportLogisimProject(imported.project);
    expect(exported.ok).toBe(false);
    if (exported.ok) return;
    expect(exported.issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining([
        "unsupported-project-element",
        "unsupported-circuit-element",
        "unsupported-component",
        "unsupported-component-child",
        "invalid-wire",
      ]),
    );
    expect(
      exported.issues.every((issue) => issue.path.length > 0 && issue.message.length > 0),
    ).toBe(true);
  });
});
