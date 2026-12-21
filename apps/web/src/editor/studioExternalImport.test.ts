import { describe, expect, it } from "vitest";
import referenceVectors from "../../../../test-vectors/logisim/reference-truth.json?raw";
import referenceCircuit from "../../../../test-vectors/logisim/fixtures/reference-scalar-gates.circ?raw";
import { parseLogisimProject } from "@signal-foundry/logisim-compat";
import { createCircuitDoc, listComponents, listWires } from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { JsEngine } from "@signal-foundry/simulator-js";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import { dispatchEditorCommand } from "./document/commands";
import { buildScalarCircuitNetlist } from "./simulation/projectSimulation";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";
import { externalCircuitToPlacement } from "./studioExternalImport";
import { exportStandardLogisimCircuit } from "./studioStandardLogisimExport";

// Port positions independently observed from the pinned external release.
const cases = [
  { facing: "east", input: "(30,100)", gateInput: "(70,100)", output: "(140,100)" },
  { facing: "north", input: "(100,170)", gateInput: "(100,130)", output: "(100,60)" },
  { facing: "west", input: "(170,100)", gateInput: "(130,100)", output: "(60,100)" },
  { facing: "south", input: "(100,30)", gateInput: "(100,70)", output: "(100,140)" },
];
describe("external circuit placement", () => {
  it("matches external-engine vectors after importing all scalar gates in four orientations", () => {
    const evidence = JSON.parse(referenceVectors) as {
      fixture: string;
      rows: {
        circuit: string;
        inputs: Record<string, "0" | "1">;
        outputs: Record<string, "0" | "1">;
      }[];
    };
    const parsed = parseLogisimProject(referenceCircuit);
    if (!parsed.ok) throw new Error("Invalid external reference fixture");
    expect(parsed.project.circuits).toHaveLength(32);
    for (const circuit of parsed.project.circuits) {
      const binding = createCircuitDoc(circuit.id as CircuitId, circuit.name);
      try {
        dispatchEditorCommand(
          generatedPlacementCommand(externalCircuitToPlacement(circuit)),
          createCollabCommandPorts(binding),
        );
        const parts = listComponents(binding);
        const netlist = buildScalarCircuitNetlist({
          circuitId: circuit.id,
          components: parts,
          wires: listWires(binding),
          circuitLibrary: {},
        });
        const exported = exportStandardLogisimCircuit(circuit.name, parts, netlist);
        if (!exported.ok) throw new Error(exported.issues[0]?.message);
        const reopened = parseLogisimProject(exported.xml);
        if (!reopened.ok) throw new Error("Invalid standard export");
        const copy = createCircuitDoc(`${circuit.id}-copy` as CircuitId, circuit.name);
        let copyParts;
        let copyNetlist;
        try {
          dispatchEditorCommand(
            generatedPlacementCommand(externalCircuitToPlacement(reopened.project.circuits[0]!)),
            createCollabCommandPorts(copy),
          );
          copyParts = listComponents(copy);
          copyNetlist = buildScalarCircuitNetlist({
            circuitId: String(copy.circuitId),
            components: copyParts,
            wires: listWires(copy),
            circuitLibrary: {},
          });
        } finally {
          copy.doc.destroy();
        }
        for (const variant of [
          { parts, netlist },
          { parts: copyParts, netlist: copyNetlist },
        ]) {
          for (const row of evidence.rows.filter((row) => row.circuit === circuit.name)) {
            const engine = new JsEngine(variant.netlist);
            for (const [label, value] of Object.entries(row.inputs)) {
              const part = variant.parts.find(
                (part) => part.typeId === "C-INPUT" && part.label === label,
              )!;
              engine.setInput(String(part.id), value);
            }
            engine.settle();
            for (const [label, value] of Object.entries(row.outputs)) {
              const part = variant.parts.find(
                (part) => part.typeId === "C-OUTPUT" && part.label === label,
              )!;
              const gate = variant.netlist.gates.find((gate) => gate.id === String(part.id))!;
              expect(engine.get(gate.output), `${circuit.name} ${JSON.stringify(row.inputs)}`).toBe(
                value,
              );
            }
          }
        }
      } finally {
        binding.doc.destroy();
      }
    }
  });

  it.each(cases)("executes imported $facing inverter after native relocation", (row) => {
    const parsed =
      parseLogisimProject(`<project source="4.1.0"><main name="main"/><circuit name="main">
      <comp name="Pin" loc="${row.input}"><a name="label" val="A"/></comp>
      <comp name="NOT Gate" loc="(100,100)"><a name="facing" val="${row.facing}"/></comp>
      <comp name="Pin" loc="${row.output}"><a name="output" val="true"/><a name="label" val="Y"/></comp>
      <wire from="${row.input}" to="${row.gateInput}"/><wire from="(100,100)" to="${row.output}"/>
    </circuit></project>`);
    if (!parsed.ok) throw new Error("Invalid fixture");
    const placement = externalCircuitToPlacement(parsed.project.circuits[0]!);
    const binding = createCircuitDoc("external" as CircuitId, "External");
    try {
      dispatchEditorCommand(
        generatedPlacementCommand(placement),
        createCollabCommandPorts(binding),
      );
      const netlist = buildScalarCircuitNetlist({
        circuitId: "external",
        components: listComponents(binding),
        wires: listWires(binding),
        circuitLibrary: {},
      });
      const engine = new JsEngine(netlist);
      const input = netlist.gates.find((gate) => gate.kind === "INPUT")!;
      const output = netlist.gates.find((gate) => gate.kind === "OUTPUT")!;
      for (const [value, expected] of [
        ["0", "1"],
        ["1", "0"],
      ] as const) {
        engine.setInput(input.id, value);
        engine.settle();
        expect(engine.get(output.output)).toBe(expected);
      }
      expect(listComponents(binding).find((part) => part.typeId === "C-NOT")?.rotation).toBe(
        { east: 0, south: 90, west: 180, north: 270 }[row.facing],
      );
    } finally {
      binding.doc.destroy();
    }
  });
  it("imports a buffer driving an LED, probe and modern output pin through a T join", () => {
    const parsed =
      parseLogisimProject(`<project source="4.1.0"><main name="main"/><circuit name="main">
      <comp name="Pin" loc="(20,100)"><a name="type" val="input"/></comp>
      <comp name="Buffer" loc="(100,100)"/>
      <comp name="Probe" loc="(160,100)"/>
      <comp name="LED" loc="(160,140)"/>
      <comp name="Pin" loc="(220,100)"><a name="type" val="output"/></comp>
      <wire from="(20,100)" to="(80,100)"/>
      <wire from="(100,100)" to="(220,100)"/>
      <wire from="(160,100)" to="(160,140)"/>
    </circuit></project>`);
    if (!parsed.ok) throw new Error("Invalid fixture");
    const placement = externalCircuitToPlacement(parsed.project.circuits[0]!);
    const binding = createCircuitDoc("display" as CircuitId, "Display");
    try {
      dispatchEditorCommand(
        generatedPlacementCommand(placement),
        createCollabCommandPorts(binding),
      );
      const netlist = buildScalarCircuitNetlist({
        circuitId: "display",
        components: listComponents(binding),
        wires: listWires(binding),
        circuitLibrary: {},
      });
      const engine = new JsEngine(netlist);
      const input = netlist.gates.find((gate) => gate.kind === "INPUT")!;
      const sinks = netlist.gates.filter((gate) => ["LED", "PROBE", "OUTPUT"].includes(gate.kind));
      expect(sinks).toHaveLength(3);
      for (const value of ["0", "1", "0"] as const) {
        engine.setInput(input.id, value);
        engine.settle();
        expect(sinks.map((sink) => engine.get(sink.output))).toEqual([value, value, value]);
      }
    } finally {
      binding.doc.destroy();
    }
  });
  it("keeps active-low LED behavior explicit until it has a native mapping", () => {
    const parsed = parseLogisimProject(
      '<project><main name="main"/><circuit name="main"><comp name="LED" loc="(100,100)"><a name="active" val="false"/></comp></circuit></project>',
    );
    if (!parsed.ok) throw new Error("Invalid fixture");
    expect(() => externalCircuitToPlacement(parsed.project.circuits[0]!)).toThrow(/Active-low/);
  });
});

it("does not drop input bubbles when the legacy Studio cannot encode them", () => {
  const parsed = parseLogisimProject(
    '<project><main name="main"/><circuit name="main"><comp name="AND Gate" loc="(100,100)"><a name="negate1" val="true"/></comp></circuit></project>',
  );
  if (!parsed.ok) throw new Error("Invalid fixture");
  expect(() => externalCircuitToPlacement(parsed.project.circuits[0]!)).toThrow(/inverted gate inputs/);
});
