import {
  type ImportItem,
  type ImportReport,
  type LogisimCircuit,
  type LogisimOpaqueElement,
  type LogisimProject,
  type ParseLimits,
} from "./model";
import { parseLogisimProject, sanitizeCircXml } from "./project";

function sourceForReport(source: LogisimCircuit["source"]): NonNullable<ImportItem["source"]> {
  return {
    tag: source.tag,
    ordinal: source.ordinal,
    attributes: { ...source.attributes },
    rawXml: source.rawXml,
  };
}

function opaqueSource(
  element: LogisimOpaqueElement,
  ordinal: number,
): NonNullable<ImportItem["source"]> {
  return {
    tag: element.tag,
    ordinal,
    attributes: { ...element.attributes },
    rawXml: element.rawXml,
  };
}

function projectToReport(project: LogisimProject, parseWarnings: readonly string[]): ImportReport {
  const items: ImportItem[] = [];
  const placeables: ImportItem[] = [];
  const preservedUnknownXml: string[] = [];
  const warnings = [...parseWarnings];

  for (const circuit of project.circuits) {
    items.push({
      kind: "circuit",
      name: circuit.name,
      classification: "exact",
      circuitId: circuit.id,
      circuitName: circuit.name,
      source: sourceForReport(circuit.source),
    });

    for (const component of circuit.components) {
      const item: ImportItem = {
        kind: "component",
        name: component.name,
        classification: component.mapping.classification,
        circuitId: circuit.id,
        circuitName: circuit.name,
        source: {
          ...sourceForReport(component.source),
          attributes: { ...component.source.attributes, ...component.attributes },
        },
        ...(component.mapping.typeId ? { typeId: component.mapping.typeId } : {}),
        ...(component.location ? { x: component.location.x, y: component.location.y } : {}),
        ...(component.label !== undefined ? { label: component.label } : {}),
        detail: component.subcircuitRef
          ? `subcircuit -> ${component.subcircuitRef}`
          : component.mapping.typeId
            ? `-> ${component.mapping.typeId}`
            : "preserved without a Studio mapping",
      };
      if (component.mapping.typeId && !component.location) {
        item.classification = "approximated";
        item.detail = "missing loc - not placed";
        warnings.push(`${circuit.name}/${component.name}: mapped but missing loc`);
      }
      items.push(item);
      if (component.mapping.classification === "unsupported")
        preservedUnknownXml.push(component.source.rawXml);
      if (
        circuit.name === project.mainCircuit &&
        item.typeId &&
        item.x !== undefined &&
        item.y !== undefined
      ) {
        placeables.push(item);
      }
      component.opaqueChildren.forEach((opaque, ordinal) => {
        items.push({
          kind: "unknown",
          name: opaque.tag,
          classification: "opaque_preserved",
          circuitId: circuit.id,
          circuitName: circuit.name,
          detail: `preserved inside ${component.name}`,
          source: opaqueSource(opaque, ordinal),
        });
        preservedUnknownXml.push(opaque.rawXml);
      });
    }

    for (const wire of circuit.wires) {
      const valid = Boolean(wire.from && wire.to);
      const item: ImportItem = {
        kind: "wire",
        name: "wire",
        classification: valid ? "exact" : "opaque_preserved",
        circuitId: circuit.id,
        circuitName: circuit.name,
        source: sourceForReport(wire.source),
        ...(wire.from && wire.to
          ? { points: [wire.from.x, wire.from.y, wire.to.x, wire.to.y] }
          : {}),
        ...(!valid ? { detail: "invalid endpoints; raw XML preserved" } : {}),
      };
      items.push(item);
      if (!valid) preservedUnknownXml.push(wire.source.rawXml);
      if (circuit.name === project.mainCircuit && valid) placeables.push(item);
    }

    circuit.metadataElements.forEach((metadata, ordinal) => {
      items.push({
        kind: "metadata",
        name: metadata.tag,
        classification: "exact",
        circuitId: circuit.id,
        circuitName: circuit.name,
        source: opaqueSource(metadata, ordinal),
      });
    });

    circuit.opaqueElements.forEach((opaque, ordinal) => {
      items.push({
        kind: "unknown",
        name: opaque.tag,
        classification: "opaque_preserved",
        circuitId: circuit.id,
        circuitName: circuit.name,
        source: opaqueSource(opaque, ordinal),
      });
      preservedUnknownXml.push(opaque.rawXml);
    });
  }

  project.metadataElements.forEach((metadata, ordinal) => {
    items.push({
      kind: "metadata",
      name: metadata.tag,
      classification: "exact",
      source: opaqueSource(metadata, ordinal),
    });
  });

  project.opaqueElements.forEach((opaque, ordinal) => {
    items.push({
      kind: "unknown",
      name: opaque.tag,
      classification: "opaque_preserved",
      source: opaqueSource(opaque, ordinal),
    });
    preservedUnknownXml.push(opaque.rawXml);
  });
  if (project.circuits.length > 1) {
    warnings.push(
      `${project.circuits.length - 1} non-main circuit(s) preserved in project IR; compatibility placeables include ${project.mainCircuit} only`,
    );
  }
  if (preservedUnknownXml.length > 0) {
    warnings.push(
      `${preservedUnknownXml.length} unknown/unsupported object(s) preserved losslessly`,
    );
  }

  return {
    ok: true,
    profile: project.profile,
    items,
    warnings,
    errors: [],
    preservedUnknownXml,
    placeables,
    project,
  };
}

/**
 * Compatibility adapter for existing report consumers. New integrations should
 * use parseLogisimProject and operate on explicit circuits.
 */
export function parseCircXml(xml: string, limits?: ParseLimits): ImportReport {
  const result = parseLogisimProject(xml, limits);
  if (result.ok) return projectToReport(result.project, result.warnings);
  return {
    ok: false,
    profile: result.profile,
    items: [],
    warnings: [...result.warnings],
    errors: [...result.errors],
    preservedUnknownXml: [],
    placeables: [],
  };
}

export { sanitizeCircXml };
export type { ImportClass, ImportItem, ImportReport, ParseLimits } from "./model";
