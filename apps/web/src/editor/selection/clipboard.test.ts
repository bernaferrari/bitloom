import { describe, expect, it } from "vitest";
import {
  addWire,
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listWires,
  placeComponent,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { createCollabCommandPorts } from "../document/collabCommandPorts";
import { dispatchUndoableEditorCommand } from "../document/commands";
import { componentWorldPins } from "../document/componentGeometry";
import { createSelectionClipboard, pasteSelectionCommands } from "./clipboard";

describe("clipboard circuit fidelity", () => {
  it("copies authoritative endpoints with stale/coincident routes and omits unrelated endpoint owners", () => {
    const binding = createCircuitDoc("copy-coincident");
    const source = placeComponent(binding, "C-BUS8-INPUT", { x: 0, y: 0 });
    const target = placeComponent(binding, "C-BUS8-OUTPUT", { x: 180, y: 0 });
    const outside = placeComponent(binding, "C-BUS8-OUTPUT", { x: 180, y: 100 });
    const points = [{ x: 600, y: 600 }, { x: 600, y: 600 }];
    const internal = addWire(binding, points, {
      bitWidth: 8, start: { componentId: source, pinId: "y", role: "source" },
      end: { componentId: target, pinId: "a", role: "target" },
    });
    addWire(binding, points, {
      bitWidth: 8, start: { componentId: source, pinId: "y", role: "source" },
      end: { componentId: outside, pinId: "a", role: "target" },
    });
    const clipboard = createSelectionClipboard(
      listComponents(binding).filter((part) => part.id !== outside), listWires(binding), [], 1,
    )!;
    expect(clipboard.wires).toHaveLength(1);
    expect(clipboard.wires[0]?.sourceId).toBe(internal);
    const copied = pasteSelectionCommands(clipboard, { x: 300, y: 300 });
    expect(copied.commands.find((command) => command.type === "wire.add")).toMatchObject({
      options: { start: { componentId: copied.componentIds[0] },
        end: { componentId: copied.componentIds[1] } },
    });
    binding.doc.destroy();
  });
  it("preserves custom code instead of replacing a copied block with the default program", () => {
    const binding = createCircuitDoc("copy-code" as CircuitId, "Code");
    const code = "input a\noutput y\ny = a";
    placeComponent(binding, "C-CODE", { x: 20, y: 40 }, { code, label: "Buffer" });
    const clipboard = createSelectionClipboard(listComponents(binding), [], [], 1)!;
    const paste = pasteSelectionCommands(clipboard, { x: 300, y: 100 });
    dispatchUndoableEditorCommand(
      { type: "batch", commands: paste.commands },
      createCollabCommandPorts(binding),
      { stopCapturing() {} },
    );
    expect(
      listComponents(binding).find((component) => component.id === paste.componentIds[0]),
    ).toMatchObject({
      code,
      label: "Buffer",
      x: 300,
      y: 100,
    });
  });

  it("keeps bus properties and reconnects copied endpoints to the copied parts", () => {
    const binding = createCircuitDoc("copy-bus" as CircuitId, "Bus");
    const source = placeComponent(binding, "C-BUS8-INPUT", { x: 0, y: 0 });
    const target = placeComponent(binding, "C-BUS8-OUTPUT", { x: 180, y: 0 });
    const components = [source, target].map((id) =>
      listComponents(binding).find((component) => component.id === id)!,
    );
    const sourcePin = componentWorldPins(components[0]!, {})[0]!;
    const targetPin = componentWorldPins(components[1]!, {})[0]!;
    const originalWire = addWire(binding, [sourcePin, targetPin], {
      bitWidth: 8,
      label: "DATA",
      layerId: "L0",
      start: { componentId: source, pinId: sourcePin.id, role: "source" },
      end: { componentId: target, pinId: targetPin.id, role: "target" },
    });
    const clipboard = createSelectionClipboard(
      components,
      listWires(binding),
      components.map((component) => ({
        id: component.id,
        pins: componentWorldPins(component, {}),
      })),
      1,
    )!;
    const paste = pasteSelectionCommands(clipboard, { x: 300, y: 100 });
    const ports = createCollabCommandPorts(binding);
    const undo = createUndoStack(binding);
    dispatchUndoableEditorCommand(
      { type: "batch", commands: paste.commands },
      ports,
      undo.undoManager,
    );
    const copiedWire = listWires(binding).find((wire) => wire.id !== originalWire)!;
    expect(copiedWire).toMatchObject({
      bitWidth: 8,
      label: "DATA",
      layerId: "L0",
      start: { componentId: paste.componentIds[0], pinId: sourcePin.id, role: "source" },
      end: { componentId: paste.componentIds[1], pinId: targetPin.id, role: "target" },
    });
    undo.undo();
    expect(new Set(listComponents(binding).map((component) => component.id))).toEqual(
      new Set([source, target]),
    );
    expect(listWires(binding).map((wire) => wire.id)).toEqual([originalWire]);
    undo.destroy();
  });
});
