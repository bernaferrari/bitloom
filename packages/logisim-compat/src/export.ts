import type { LogisimComponent, LogisimProject } from "./model";

export type LogisimExportIssueCode =
  | "duplicate-circuit-name"
  | "missing-main-circuit"
  | "unsupported-project-element"
  | "unsupported-circuit-element"
  | "unsupported-component"
  | "unsupported-component-child"
  | "missing-component-location"
  | "broken-subcircuit-reference"
  | "invalid-wire";

export type LogisimExportIssue = Readonly<{
  code: LogisimExportIssueCode;
  path: string;
  message: string;
}>;

export type LogisimExportResult =
  | Readonly<{ ok: true; xml: string; issues: readonly [] }>
  | Readonly<{ ok: false; issues: readonly LogisimExportIssue[] }>;

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function serializeAttributes(attributes: Readonly<Record<string, string>>): string {
  return Object.entries(attributes)
    .map(([name, value]) => ` ${name}="${escapeXml(value)}"`)
    .join("");
}

function componentXml(component: LogisimComponent, indent: string): string {
  const attributes = {
    ...component.xmlAttributes,
    ...(component.library !== undefined ? { lib: component.library } : {}),
    ...(component.location ? { loc: `(${component.location.x},${component.location.y})` } : {}),
    name: component.name,
  };
  if (component.attributeEntries.length === 0)
    return `${indent}<comp${serializeAttributes(attributes)}/>`;
  const nested = component.attributeEntries.map((entry) => {
    const entryAttributes = { ...entry.xmlAttributes, name: entry.name, val: entry.value };
    return `${indent}  <a${serializeAttributes(entryAttributes)}/>`;
  });
  return [`${indent}<comp${serializeAttributes(attributes)}>`, ...nested, `${indent}</comp>`].join(
    "\n",
  );
}

function validateForExport(project: LogisimProject): LogisimExportIssue[] {
  const issues: LogisimExportIssue[] = [];
  const circuitNames = new Set<string>();
  for (const circuit of project.circuits) {
    if (circuitNames.has(circuit.name)) {
      issues.push({
        code: "duplicate-circuit-name",
        path: `circuits/${circuit.id}`,
        message: `duplicate circuit name ${circuit.name}`,
      });
    }
    circuitNames.add(circuit.name);
  }
  if (!circuitNames.has(project.mainCircuit)) {
    issues.push({
      code: "missing-main-circuit",
      path: "mainCircuit",
      message: `main circuit ${project.mainCircuit} does not exist`,
    });
  }
  for (const opaque of project.opaqueElements) {
    issues.push({
      code: "unsupported-project-element",
      path: `project/${opaque.tag}`,
      message: `cannot export opaque project element <${opaque.tag}> without changing semantics`,
    });
  }
  for (const circuit of project.circuits) {
    for (const opaque of circuit.opaqueElements) {
      issues.push({
        code: "unsupported-circuit-element",
        path: `circuits/${circuit.id}/${opaque.tag}`,
        message: `cannot export opaque circuit element <${opaque.tag}> without changing semantics`,
      });
    }
    for (const component of circuit.components) {
      const path = `circuits/${circuit.id}/components/${component.id}`;
      if (
        component.mapping.classification === "unsupported" ||
        component.mapping.classification === "opaque_preserved" ||
        component.mapping.classification === "approximated"
      ) {
        issues.push({
          code: "unsupported-component",
          path,
          message: `${component.name} is ${component.mapping.classification}; supported-subset export requires exact or equivalent semantics`,
        });
      }
      if (!component.location) {
        issues.push({
          code: "missing-component-location",
          path,
          message: `${component.name} has no valid location`,
        });
      }
      if (component.subcircuitRef && !circuitNames.has(component.subcircuitRef)) {
        issues.push({
          code: "broken-subcircuit-reference",
          path,
          message: `subcircuit ${component.subcircuitRef} does not exist`,
        });
      }
      for (const child of component.opaqueChildren) {
        issues.push({
          code: "unsupported-component-child",
          path: `${path}/${child.tag}`,
          message: `cannot export opaque <${child.tag}> data inside ${component.name}`,
        });
      }
    }
    for (const wire of circuit.wires) {
      if (!wire.from || !wire.to) {
        issues.push({
          code: "invalid-wire",
          path: `circuits/${circuit.id}/wires/${wire.id}`,
          message: "wire has invalid endpoints",
        });
      }
    }
  }
  return issues;
}

/** Export only the subset for which semantic preservation is explicit. */
export function exportLogisimProject(project: LogisimProject): LogisimExportResult {
  const issues = validateForExport(project);
  if (issues.length > 0) return { ok: false, issues };

  const rootAttributes = {
    ...project.xmlAttributes,
    ...(project.sourceVersion !== undefined ? { source: project.sourceVersion } : {}),
    ...(project.fileVersion !== undefined ? { version: project.fileVersion } : {}),
  };
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<project${serializeAttributes(rootAttributes)}>`,
  ];
  for (const metadata of project.metadataElements) lines.push(`  ${metadata.rawXml}`);
  lines.push(`  <main name="${escapeXml(project.mainCircuit)}"/>`);
  for (const circuit of project.circuits) {
    lines.push(
      `  <circuit${serializeAttributes({ ...circuit.xmlAttributes, name: circuit.name })}>`,
    );
    for (const entry of circuit.attributeEntries) {
      lines.push(
        `    <a${serializeAttributes({ ...entry.xmlAttributes, name: entry.name, val: entry.value })}/>`,
      );
    }
    for (const metadata of circuit.metadataElements) lines.push(`    ${metadata.rawXml}`);
    for (const component of circuit.components) lines.push(componentXml(component, "    "));
    for (const wire of circuit.wires) {
      lines.push(
        `    <wire${serializeAttributes({
          ...wire.xmlAttributes,
          from: `(${wire.from!.x},${wire.from!.y})`,
          to: `(${wire.to!.x},${wire.to!.y})`,
        })}/>`,
      );
    }
    lines.push("  </circuit>");
  }
  lines.push("</project>");
  return { ok: true, xml: `${lines.join("\n")}\n`, issues: [] };
}
