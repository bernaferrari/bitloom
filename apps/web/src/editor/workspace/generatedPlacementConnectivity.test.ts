import { describe, expect, it } from "vitest";
import { createCircuitDoc, listComponents, listWires } from "@signal-foundry/collab";
import type { ComponentId, CircuitId } from "@signal-foundry/core";
import { JsEngine } from "@signal-foundry/simulator-js";
import { createCollabCommandPorts } from "../document/collabCommandPorts";
import { dispatchEditorCommand } from "../document/commands";
import { buildScalarCircuitNetlist } from "../simulation/projectSimulation";
import { generatedPlacementCommand } from "./generatedPlacement";

describe("generated circuit connectivity", () => {
  it("executes explicit pin connections independently of imported drawing coordinates", () => {
    const binding = createCircuitDoc("imported" as CircuitId, "Imported");
    const a = "input" as ComponentId;
    const y = "output" as ComponentId;
    try {
      dispatchEditorCommand(
        generatedPlacementCommand({
          components: [
            { id: a, typeId: "C-INPUT", x: 100, y: 100 },
            { id: y, typeId: "C-OUTPUT", x: 300, y: 100 },
          ],
          wires: [
            {
              points: [
                { x: 10, y: 10 },
                { x: 20, y: 10 },
              ],
              start: { componentId: a, pinId: "y", role: "source" },
              end: { componentId: y, pinId: "a", role: "target" },
            },
          ],
        }),
        createCollabCommandPorts(binding),
      );
      const netlist = buildScalarCircuitNetlist({
        circuitId: "imported",
        components: listComponents(binding),
        wires: listWires(binding),
        circuitLibrary: {},
      });
      const input = netlist.gates.find((gate) => gate.kind === "INPUT")!;
      const output = netlist.gates.find((gate) => gate.kind === "OUTPUT")!;
      const engine = new JsEngine(netlist);
      for (const value of ["0", "1"] as const) {
        engine.setInput(input.id, value);
        engine.settle();
        expect(engine.get(output.output)).toBe(value);
      }
    } finally {
      binding.doc.destroy();
    }
  });
});
