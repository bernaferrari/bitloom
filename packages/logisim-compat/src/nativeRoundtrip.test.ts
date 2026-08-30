import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { exportLogisimProject } from "./export";
import { parseLogisimProject } from "./project";

type MatrixRow = Readonly<{
  id: string;
  fixture: string;
  roundTrip: "exact" | "reject";
}>;

const matrix = JSON.parse(
  readFileSync(
    fileURLToPath(
      new URL("../../../test-vectors/logisim/useful-subset.matrix.json", import.meta.url),
    ),
    "utf8",
  ),
) as { rows: readonly MatrixRow[] };

function readFixture(path: string): string {
  return readFileSync(fileURLToPath(new URL(`../../../${path}`, import.meta.url)), "utf8");
}

function sortedRecord(record: Readonly<Record<string, string>>): Readonly<Record<string, string>> {
  return Object.fromEntries(
    Object.entries(record).sort(([left], [right]) => left.localeCompare(right)),
  );
}

/**
 * Compare only semantic IR, intentionally excluding source ids, ordinals, and raw XML.
 * This makes the assertion stable while still catching silent attribute, hierarchy,
 * geometry, or topology loss across export/import.
 */
function semanticProject(project: Parameters<typeof exportLogisimProject>[0]) {
  return {
    profile: project.profile,
    sourceVersion: project.sourceVersion,
    fileVersion: project.fileVersion,
    mainCircuit: project.mainCircuit,
    xmlAttributes: sortedRecord(project.xmlAttributes),
    metadata: project.metadataElements.map((item) => item.rawXml),
    opaque: project.opaqueElements.map((item) => item.rawXml),
    circuits: project.circuits.map((circuit) => ({
      name: circuit.name,
      xmlAttributes: sortedRecord(circuit.xmlAttributes),
      attributes: sortedRecord(circuit.attributes),
      metadata: circuit.metadataElements.map((item) => item.rawXml),
      opaque: circuit.opaqueElements.map((item) => item.rawXml),
      components: circuit.components.map((component) => ({
        name: component.name,
        library: component.library,
        location: component.location,
        facing: component.facing,
        rotationDegrees: component.rotationDegrees,
        bitWidth: component.bitWidth,
        label: component.label,
        subcircuitRef: component.subcircuitRef,
        xmlAttributes: sortedRecord(component.xmlAttributes),
        attributes: sortedRecord(component.attributes),
        mapping: component.mapping,
        opaqueChildren: component.opaqueChildren.map((item) => item.rawXml),
      })),
      wires: circuit.wires.map((wire) => ({
        from: wire.from,
        to: wire.to,
        xmlAttributes: sortedRecord(wire.xmlAttributes),
      })),
    })),
  };
}

describe("versioned native Logisim corpus round trips", () => {
  it("preserves semantic IR for every exact matrix row plus bent hierarchy", () => {
    const rows = matrix.rows.filter((row) => row.roundTrip === "exact");
    for (const row of rows) {
      const imported = parseLogisimProject(readFixture(row.fixture));
      expect(imported.ok, row.id).toBe(true);
      if (!imported.ok) continue;
      const exported = exportLogisimProject(imported.project);
      expect(exported.ok, row.id).toBe(true);
      if (!exported.ok) continue;
      const reparsed = parseLogisimProject(exported.xml);
      expect(reparsed.ok, row.id).toBe(true);
      if (!reparsed.ok) continue;
      expect(semanticProject(reparsed.project), row.id).toEqual(semanticProject(imported.project));
    }
  });

  it("rejects every explicitly non-round-trippable matrix row", () => {
    for (const row of matrix.rows.filter((candidate) => candidate.roundTrip === "reject")) {
      const imported = parseLogisimProject(readFixture(row.fixture));
      expect(imported.ok, row.id).toBe(true);
      if (!imported.ok) continue;
      const exported = exportLogisimProject(imported.project);
      expect(exported.ok, row.id).toBe(false);
      if (exported.ok) continue;
      expect(exported.issues.length, row.id).toBeGreaterThan(0);
      expect(
        exported.issues.every((issue) => issue.path.length > 0 && issue.message.length > 0),
        row.id,
      ).toBe(true);
    }
  });
});
