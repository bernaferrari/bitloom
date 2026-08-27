import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LOGISIM_CORPUS } from "./corpus";
import { exportLogisimProject } from "./export";
import type { LogisimCircuit, LogisimProject } from "./model";
import { parseCircXml } from "./parse";
import { parseLogisimProject } from "./project";

function fixture(name: string): string {
  return readFileSync(fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url)), "utf8");
}

function circuitSemantics(circuit: LogisimCircuit) {
  return {
    name: circuit.name,
    attributes: circuit.attributes,
    components: circuit.components.map((component) => ({
      name: component.name,
      library: component.library,
      location: component.location,
      facing: component.facing,
      rotationDegrees: component.rotationDegrees,
      bitWidth: component.bitWidth,
      label: component.label,
      subcircuitRef: component.subcircuitRef,
      attributes: component.attributes,
      classification: component.mapping.classification,
      typeId: component.mapping.typeId,
    })),
    wires: circuit.wires.map((wire) => ({ from: wire.from, to: wire.to })),
    nets: circuit.topology.nets
      .map((net) => net.wireIds.length)
      .sort((left, right) => left - right),
    opaqueTags: circuit.opaqueElements.map((element) => element.tag).sort(),
  };
}

function projectSemantics(project: LogisimProject) {
  return {
    mainCircuit: project.mainCircuit,
    profile: project.profile,
    sourceVersion: project.sourceVersion,
    fileVersion: project.fileVersion,
    metadataTags: project.metadataElements.map((element) => element.tag).sort(),
    opaqueTags: project.opaqueElements.map((element) => element.tag).sort(),
    circuits: project.circuits.map(circuitSemantics),
  };
}

describe("import-export-import for the supported subset", () => {
  it("preserves circuit ownership, locations, labels, facing, widths, and topology", () => {
    const imported = parseLogisimProject(fixture("supported-roundtrip.circ"));
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;

    const exported = exportLogisimProject(imported.project);
    expect(exported.ok).toBe(true);
    if (!exported.ok) return;

    const reparsed = parseLogisimProject(exported.xml);
    expect(reparsed.ok).toBe(true);
    if (!reparsed.ok) return;

    expect(projectSemantics(reparsed.project)).toEqual(projectSemantics(imported.project));
  });

  it("is stable across a second export of the reimported project", () => {
    const imported = parseLogisimProject(fixture("supported-roundtrip.circ"));
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;

    const first = exportLogisimProject(imported.project);
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const reparsed = parseLogisimProject(first.xml);
    expect(reparsed.ok).toBe(true);
    if (!reparsed.ok) return;

    const second = exportLogisimProject(reparsed.project);
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.xml).toBe(first.xml);
  });

  it("round-trips the fully supported corpus fixture without losing objects", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "classic-combinational");
    expect(fixture).toBeTruthy();
    if (!fixture) return;

    const imported = parseLogisimProject(fixture.xml);
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;

    const exported = exportLogisimProject(imported.project);
    expect(exported.ok).toBe(true);
    if (!exported.ok) return;

    const reparsed = parseLogisimProject(exported.xml);
    expect(reparsed.ok).toBe(true);
    if (!reparsed.ok) return;
    expect(projectSemantics(reparsed.project)).toEqual(projectSemantics(imported.project));

    const firstReport = parseCircXml(fixture.xml);
    const secondReport = parseCircXml(exported.xml);
    expect(
      secondReport.items
        .map((item) => `${item.kind}:${item.name}:${item.circuitName ?? ""}`)
        .sort(),
    ).toEqual(
      firstReport.items.map((item) => `${item.kind}:${item.name}:${item.circuitName ?? ""}`).sort(),
    );
  });
});

describe("splitter and bit extender round-trip", () => {
  it("round-trips the promoted fixtures with their width attributes preserved verbatim", () => {
    const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
    for (const name of [
      "test-vectors/logisim/fixtures/bus-splitter.circ",
      "test-vectors/logisim/fixtures/bus-bit-extender.circ",
    ]) {
      const imported = parseLogisimProject(readFileSync(join(repoRoot, name), "utf8"));
      expect(imported.ok, name).toBe(true);
      if (!imported.ok) continue;
      const exported = exportLogisimProject(imported.project);
      expect(exported.ok, name).toBe(true);
      if (!exported.ok) continue;
      const reparsed = parseLogisimProject(exported.xml);
      expect(reparsed.ok, name).toBe(true);
      if (!reparsed.ok) continue;
      const signature = (
        components: readonly { name: string; attributes: Record<string, string> }[],
      ) =>
        components
          .map(
            (c) =>
              `${c.name}:${c.attributes.fanout ?? ""}:${c.attributes.bitwidth ?? ""}:${c.attributes.in_width ?? ""}:${c.attributes.out_width ?? ""}:${c.attributes.extend_type ?? ""}:${c.attributes.appear ?? ""}:${c.attributes.spacing ?? ""}`,
          )
          .sort();
      const before = imported.project.circuits.flatMap((circuit) => circuit.components);
      const after = reparsed.project.circuits.flatMap((circuit) => circuit.components);
      expect(signature(after), name).toEqual(signature(before));
    }
  });

  it("keeps non-even splits and one-fill extension fail-closed unsupported", () => {
    const uneven = parseLogisimProject(
      `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(80,10)" name="Splitter"><a name="fanout" val="4"/><a name="bitwidth" val="6"/></comp></circuit></project>`,
    );
    expect(uneven.ok).toBe(true);
    if (uneven.ok) {
      expect(exportLogisimProject(uneven.project).ok).toBe(false);
      expect(uneven.project.circuits[0]!.components[0]!.mapping.classification).toBe("unsupported");
    }

    const oneFill = parseLogisimProject(
      `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(80,10)" name="Bit Extender"><a name="in_width" val="4"/><a name="out_width" val="8"/><a name="extend_type" val="one"/></comp></circuit></project>`,
    );
    expect(oneFill.ok).toBe(true);
    if (oneFill.ok) {
      expect(exportLogisimProject(oneFill.project).ok).toBe(false);
      expect(oneFill.project.circuits[0]!.components[0]!.mapping.classification).toBe(
        "unsupported",
      );
    }
  });
});

describe("flat report ownership and lossless opaque records", () => {
  it("attaches circuit ownership to every circuit-scoped item and raw XML to every preserved object", () => {
    const report = parseCircXml(fixture("opaque-payload.circ"));
    expect(report.ok).toBe(true);
    expect(report.project).toBeTruthy();

    for (const item of report.items) {
      if (item.kind === "circuit" || item.circuitName !== undefined) {
        expect(item.circuitId, item.name).toBeTruthy();
        expect(item.circuitName, item.name).toBeTruthy();
      }
      if (item.classification === "opaque_preserved" || item.classification === "unsupported") {
        expect(item.source?.rawXml, item.name).toBeTruthy();
        expect(report.preservedUnknownXml, item.name).toContain(item.source?.rawXml);
      }
    }
  });

  it("lists project and circuit metadata in the report so lib/appear/bounds cannot disappear", () => {
    const report = parseCircXml(`<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0">
  <lib desc="#Wiring" name="0"/>
  <circuit name="main">
    <appear><circ-anchor facing="east"/></appear>
    <bounds x="0" y="0" width="100" height="80"/>
    <comp lib="0" loc="(10,10)" name="Pin"/>
  </circuit>
</project>`);
    expect(report.items.some((item) => item.kind === "metadata" && item.name === "lib")).toBe(true);
    expect(
      report.items.some(
        (item) => item.kind === "metadata" && item.name === "appear" && item.circuitName === "main",
      ),
    ).toBe(true);
    expect(
      report.items.some(
        (item) => item.kind === "metadata" && item.name === "bounds" && item.circuitName === "main",
      ),
    ).toBe(true);
    expect(report.placeables.some((item) => item.kind === "metadata")).toBe(false);
  });

  it("fails closed on corpus fixtures that contain unsupported constructs", () => {
    for (const id of ["bus-and-splitter", "sequential-memory", "opaque-construct"] as const) {
      const fixture = LOGISIM_CORPUS.find((entry) => entry.id === id);
      expect(fixture, id).toBeTruthy();
      if (!fixture) continue;
      const imported = parseLogisimProject(fixture.xml);
      expect(imported.ok, id).toBe(true);
      if (!imported.ok) continue;
      const exported = exportLogisimProject(imported.project);
      expect(exported.ok, id).toBe(false);
    }
  });
});
