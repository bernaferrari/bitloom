import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseLogisimProject } from "./project";
import { externalPortsForComponent } from "./externalPorts";

const evidence = JSON.parse(
  readFileSync(
    new URL("../../../test-vectors/logisim/reference-ports.json", import.meta.url),
    "utf8",
  ),
) as {
  rows: {
    spec: string;
    name: string;
    attributes: Record<string, string>;
    ports: { x: number; y: number; direction: string }[];
  }[];
};

function component(name: string, attributes: Record<string, string>) {
  const parsed = parseLogisimProject(
    `<project source="4.1.0"><main name="main"/><circuit name="main"><comp name="${name}" loc="(100,200)">${Object.entries(
      attributes,
    )
      .map(([name, value]) => `<a name="${name}" val="${value}"/>`)
      .join("")}</comp></circuit></project>`,
  );
  if (!parsed.ok) throw new Error(parsed.errors.join(", "));
  return parsed.project.circuits[0]!.components[0]!;
}

describe("external Logisim gate anchors", () => {
  it.each(evidence.rows)("matches independently observed $spec ports", (row) => {
    const ports = externalPortsForComponent(component(row.name, row.attributes));
    expect(
      ports?.map((port) => ({
        x: port.point.x - 100,
        y: port.point.y - 200,
        direction: port.direction,
      })),
    ).toEqual(row.ports);
  });
  it("refuses unmeasured multi-input and negated-input layouts", () => {
    expect(externalPortsForComponent(component("AND Gate", { inputs: "3" }))).toBeUndefined();
    expect(externalPortsForComponent(component("AND Gate", { negate0: "true" }))).toBeUndefined();
    expect(externalPortsForComponent(component("NOT Gate", { size: "40" }))).toBeUndefined();
  });
  it("rejects conflicting and bidirectional pin roles instead of guessing", () => {
    expect(component("Pin", { type: "output" }).mapping.typeId).toBe("C-OUTPUT");
    expect(component("Pin", { output: "true" }).mapping.typeId).toBe("C-OUTPUT");
    expect(component("Pin", { type: "input", output: "true" }).mapping.classification).toBe(
      "unsupported",
    );
    expect(component("Pin", { type: "inout" }).mapping.classification).toBe("unsupported");
  });
});
