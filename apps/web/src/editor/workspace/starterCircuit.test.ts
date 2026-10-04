import { describe, expect, it } from "vitest";
import {
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listWires,
} from "@signal-foundry/collab";
import { firstLightSeedCommand } from "./starterCircuit";
import { dispatchEditorCommand } from "../document/commands";
import { createCollabCommandPorts } from "../document/collabCommandPorts";
import { componentWorldPins } from "../document/componentGeometry";
import { buildConnectivityNets } from "../wiring/connectivity";

describe("first-light starter command", () => {
  it("places a connected inverter with explicit ports and undoes as one edit", () => {
    const binding = createCircuitDoc("starter-test");
    const undo = createUndoStack(binding);
    try {
      dispatchEditorCommand(firstLightSeedCommand(), createCollabCommandPorts(binding));
      const parts = listComponents(binding);
      const wires = listWires(binding);
      expect(parts.map((part) => part.typeId)).toEqual(["C-INPUT", "C-NOT", "C-OUTPUT"]);
      expect(parts.map((part) => part.label)).toEqual(["A", "", "Y"]);
      expect(wires).toHaveLength(2);
      for (const wire of wires) {
        for (const side of ["start", "end"] as const) {
          const endpoint = wire[side]!;
          expect(endpoint).toBeDefined();
          const part = parts.find((item) => item.id === endpoint.componentId)!;
          const pin = componentWorldPins(part, {}).find((item) => item.id === endpoint.pinId)!;
          expect(side === "start" ? wire.points.slice(0, 2) : wire.points.slice(-2)).toEqual([
            pin.x,
            pin.y,
          ]);
        }
      }
      const nets = buildConnectivityNets(wires, []);
      expect(nets).toHaveLength(2);
      expect(nets.map((net) => net.endpoints.length)).toEqual([2, 2]);
      expect(undo.undoManager.undoStack).toHaveLength(1);
      undo.undo();
      expect(listComponents(binding)).toEqual([]);
      expect(listWires(binding)).toEqual([]);
      undo.redo();
      expect(listComponents(binding)).toEqual(parts);
      expect(listWires(binding)).toEqual(wires);
    } finally {
      undo.destroy();
      binding.doc.destroy();
    }
  });
});
