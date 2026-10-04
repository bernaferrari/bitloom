import { describe, expect, it } from "vitest";
import {
  addWire, createCircuitDoc, createUndoStack, listComponents, listWires, placeComponent,
} from "@signal-foundry/collab";
import { componentSize, componentWorldPins } from "../document/componentGeometry";
import { createCollabCommandPorts } from "../document/collabCommandPorts";
import { dispatchUndoableEditorCommand } from "../document/commands";
import {
  alignSelectionCommands, distributeSelectionCommands, mirrorSelectionCommands,
  rotateSelectionCommands,
} from "./transforms";

describe("arranging real connected components", () => {
  it("rotates a rectangle around its center, retains attached copper, and undoes as one edit", () => {
    const binding = createCircuitDoc("rectangle-rotate");
    const gate = placeComponent(binding, "C-AND", { x: 32, y: 48 });
    const output = placeComponent(binding, "C-OUTPUT", { x: 180, y: 48 });
    const original = listComponents(binding).find((part) => part.id === gate)!;
    const sourcePin = componentWorldPins(original, {})[2]!;
    const targetPin = componentWorldPins(listComponents(binding).find((part) => part.id === output)!, {})[0]!;
    addWire(binding, [sourcePin, targetPin], {
      start: { componentId: gate, pinId: sourcePin.id, role: "source" },
      end: { componentId: output, pinId: targetPin.id, role: "target" },
    });
    const originalWire = listWires(binding)[0]!;
    const size = componentSize(original);
    expect(size.w).not.toBe(size.h);
    const history = createUndoStack(binding);
    dispatchUndoableEditorCommand({ type: "batch", commands:
      rotateSelectionCommands([original], 90, 8, componentSize) },
    createCollabCommandPorts(binding), history.undoManager);
    const rotated = listComponents(binding).find((part) => part.id === gate)!;
    const rotatedSize = componentSize(rotated);
    expect(rotated.x + rotatedSize.w / 2).toBe(original.x + size.w / 2);
    expect(rotated.y + rotatedSize.h / 2).toBe(original.y + size.h / 2);
    const newPin = componentWorldPins(rotated, {}).find((pin) => pin.id === sourcePin.id)!;
    expect(listWires(binding)[0]!.points.slice(0, 2)).toEqual([newPin.x, newPin.y]);
    expect(history.undoManager.undoStack).toHaveLength(1);
    history.undo();
    expect(listComponents(binding).find((part) => part.id === gate)).toEqual(original);
    expect(listWires(binding)[0]).toEqual(originalWire);
    history.redo();
    expect(listComponents(binding).find((part) => part.id === gate)).toEqual(rotated);
    for (let turn = 0; turn < 3; turn++) {
      const current = listComponents(binding).find((part) => part.id === gate)!;
      dispatchUndoableEditorCommand({ type: "batch", commands:
        rotateSelectionCommands([current], 90, 8, componentSize) },
      createCollabCommandPorts(binding), history.undoManager);
    }
    expect(listComponents(binding).find((part) => part.id === gate)).toEqual(original);
    expect(listWires(binding)[0]!.points.slice(0, 2)).toEqual([sourcePin.x, sourcePin.y]);
    history.destroy();
    binding.doc.destroy();
  });

  it("reflects direction across the requested axis and leaves locked parts untouched", () => {
    const parts = [
      { id: "right", x: 0, y: 0, rotation: 0 },
      { id: "down", x: 100, y: 100, rotation: 90 },
      { id: "locked", x: 900, y: 900, rotation: 0, locked: true },
    ];
    const size = () => ({ w: 40, h: 40 });
    expect(mirrorSelectionCommands(parts, "h", size)).toEqual([
      { type: "component.update", id: "right", fields: { x: 100, y: 0, rotation: 180 } },
      { type: "component.update", id: "down", fields: { x: 0, y: 100, rotation: 90 } },
    ]);
    expect(mirrorSelectionCommands(parts, "v", size)).toEqual([
      { type: "component.update", id: "right", fields: { x: 0, y: 100, rotation: 0 } },
      { type: "component.update", id: "down", fields: { x: 100, y: 0, rotation: 270 } },
    ]);
    expect(rotateSelectionCommands([parts[2]!], 90, 8, size)).toEqual([]);
  });

  it("arranges only editable parts, retains distribution end anchors and omits no-op moves", () => {
    const parts = [
      { id: "a", x: 0, y: 0 }, { id: "b", x: 100, y: 20 },
      { id: "c", x: 300, y: 40 }, { id: "locked", x: -900, y: -900, locked: true },
    ];
    const size = () => ({ w: 40, h: 40 });
    expect(alignSelectionCommands(parts, "left", size)).toEqual([
      { type: "component.move", id: "b", position: { x: 0, y: 20 } },
      { type: "component.move", id: "c", position: { x: 0, y: 40 } },
    ]);
    expect(distributeSelectionCommands(parts, "h", size)).toEqual([
      { type: "component.move", id: "b", position: { x: 150, y: 20 } },
    ]);
    expect(distributeSelectionCommands(parts.filter((part) => part.id !== "c"), "h", size)).toEqual([]);
    expect(alignSelectionCommands(parts.map((part) => ({ ...part, x: 0 })), "left", size)).toEqual([]);
  });
});
