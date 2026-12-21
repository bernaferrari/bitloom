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
  it("aligns individual inverted inputs with the measured 4.1.0 terminals", () => {
    const ports = externalPortsForComponent(component("AND Gate", { facing: "west", negate0: "true" }));
    expect(ports?.map(p => p.point)).toEqual([{ x: 100, y: 200 }, { x: 160, y: 180 }, { x: 150, y: 220 }]);
    const south = externalPortsForComponent(component("XOR Gate", { inputs: "3", facing: "south", negate1: "true" }));
    expect(south?.[2]?.point).toEqual({ x: 100, y: 130 });
  });
  it("refuses out-of-range inputs and invalid negation flags", () => {
    expect(externalPortsForComponent(component("AND Gate", { inputs: "9" }))).toBeUndefined();
    expect(externalPortsForComponent(component("AND Gate", { negate2: "true" }))).toBeUndefined();
    expect(externalPortsForComponent(component("AND Gate", { negate0: "maybe" }))).toBeUndefined();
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

it.each([
  { name: "AND Gate", attrs: { inputs: "4", size: "70" }, expected: [[0,0, "out"],[-70,-30,"in"],[-70,-10,"in"],[-70,10,"in"],[-70,30,"in"]] },
  { name: "Multiplexer", attrs: { facing: "west", enable: "true" }, expected: [[30,-10,"in"],[30,10,"in"],[20,20,"in"],[10,20,"in"],[0,0,"out"]] },
  { name: "Multiplexer", attrs: { facing: "north", selloc:"tr", enable: "true" }, expected: [[-10,30,"in"],[10,30,"in"],[20,20,"in"],[20,10,"in"],[0,0,"out"]] },
  { name: "Multiplexer", attrs: { select: "2", enable: "false" }, expected: [[-40,-20,"in"],[-40,-10,"in"],[-40,0,"in"],[-40,10,"in"],[-20,20,"in"],[0,0,"out"]] },
  { name: "Adder", attrs: {}, expected: [[-40,-10,"in"],[-40,10,"in"],[0,0,"out"],[-20,-20,"in"],[-20,20,"out"]] },
  { name: "Register", attrs: { appearance: "classic" }, expected: [[0,0,"out"],[-30,0,"in"],[-20,20,"in"],[-10,20,"in"],[-30,10,"in"]] },
  { name: "Comparator", attrs: {}, expected: [[-40,-10,"in"],[-40,10,"in"],[0,-10,"out"],[0,0,"out"],[0,10,"out"]] },
  { name: "Splitter", attrs: { incoming: "4", fanout: "4" }, expected: [[0,0,"in"],[20,-40,"in"],[20,-30,"in"],[20,-20,"in"],[20,-10,"in"]] },
  { name: "ROM", attrs: { addrWidth: "2", dataWidth: "8" }, expected: [[0,10,"in"],[240,60,"out"]] },
  { name: "RAM", attrs: { addrWidth: "4", dataWidth: "8", asyncread: "true" }, expected: [[0,10,"in"],[240,90,"out"],[0,90,"in"],[0,60,"in"],[0,50,"in"],[0,70,"in"]] },
])("matches additional live 4.1.0 factory observations for $name", ({ name, attrs, expected }) => {
  const ports = externalPortsForComponent(component(name, attrs as Record<string,string>));
  expect(ports?.map(port=>[port.point.x-100,port.point.y-200,port.direction])).toEqual(expected);
});
