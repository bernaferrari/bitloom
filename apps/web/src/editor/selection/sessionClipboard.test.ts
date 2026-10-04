import { describe, expect, it } from "vitest";
import {
  addWire,
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listWires,
  placeComponent,
  setLayers,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { createCollabCommandPorts } from "../document/collabCommandPorts";
import { dispatchUndoableEditorCommand } from "../document/commands";
import { componentWorldPins } from "../document/componentGeometry";
import { createSelectionClipboard, pasteSelectionCommands } from "./clipboard";
import { createSessionClipboardStore } from "./sessionClipboard";

describe("session circuit clipboard", () => {
  it("pastes between remounted sheets into the destination layer with one undo", () => {
    const from = createCircuitDoc("source-sheet" as CircuitId, "Source");
    const to = createCircuitDoc("target-sheet" as CircuitId, "Target");
    setLayers(from, [{ id: "source-layer", name: "Source layer", visible: true, locked: false }]);
    setLayers(to, [{ id: "target-layer", name: "Target layer", visible: true, locked: false }]);
    const source = placeComponent(
      from,
      "C-BUS8-INPUT",
      { x: 0, y: 0 },
      { layerId: "source-layer" },
    );
    const target = placeComponent(
      from,
      "C-BUS8-OUTPUT",
      { x: 180, y: 0 },
      { layerId: "source-layer" },
    );
    const code = "input a\noutput y\ny = a";
    const codeId = placeComponent(
      from,
      "C-CODE",
      { x: 80, y: 100 },
      { layerId: "source-layer", code },
    );
    const moduleId = placeComponent(
      from,
      "C-SUBCIRCUIT",
      { x: 180, y: 100 },
      {
        layerId: "source-layer",
        refCircuitId: "project-module" as CircuitId,
      },
    );
    const components = [source, target, codeId, moduleId].map((id) =>
      listComponents(from).find((component) => component.id === id)!,
    );
    const startPin = componentWorldPins(components[0]!, {})[0]!;
    const endPin = componentWorldPins(components[1]!, {})[0]!;
    addWire(from, [startPin, endPin], {
      layerId: "source-layer",
      bitWidth: 8,
      label: "DATA",
      start: { componentId: source, pinId: startPin.id, role: "source" },
      end: { componentId: target, pinId: endPin.id, role: "target" },
    });
    const store = createSessionClipboardStore();
    const sourceEditor = store.forEditor("project", "source-sheet", () => "source-layer");
    sourceEditor.setSelectionClipboard(
      createSelectionClipboard(
        components,
        listWires(from),
        components.map((component) => ({
          id: component.id,
          pins: componentWorldPins(component, {}),
        })),
        1,
      )!,
    );
    const destinationEditor = store.forEditor("project", "target-sheet", () => "target-layer");
    const paste = pasteSelectionCommands(destinationEditor.selectionClipboard()!, {
      x: 300,
      y: 200,
    });
    const undo = createUndoStack(to);
    dispatchUndoableEditorCommand(
      { type: "batch", commands: paste.commands },
      createCollabCommandPorts(to),
      undo.undoManager,
    );
    const pasted = listComponents(to);
    expect(pasted).toHaveLength(4);
    expect(pasted.every((component) => component.layerId === "target-layer")).toBe(true);
    expect(pasted.find((component) => component.typeId === "C-CODE")?.code).toBe(code);
    expect(pasted.find((component) => component.typeId === "C-SUBCIRCUIT")?.refCircuitId).toBe(
      "project-module",
    );
    expect(listWires(to)[0]).toMatchObject({
      layerId: "target-layer",
      bitWidth: 8,
      label: "DATA",
      start: { componentId: paste.componentIds[0] },
      end: { componentId: paste.componentIds[1] },
    });
    expect(undo.undoManager.undoStack).toHaveLength(1);
    undo.undo();
    expect(listComponents(to)).toEqual([]);
    expect(listWires(to)).toEqual([]);
    expect(listComponents(from)).toHaveLength(4);
    undo.destroy();
  });

  it("preserves same-sheet layers and isolates projects and application sessions", () => {
    const store = createSessionClipboardStore();
    const editor = store.forEditor("one-project", "one-sheet", () => "active-layer");
    const clipboard = createSelectionClipboard(
      [{ id: "gate", typeId: "C-NOT", x: 0, y: 0, layerId: "original-layer" }],
      [],
      [],
      1,
    )!;
    editor.setSelectionClipboard(clipboard);
    expect(
      store.forEditor("one-project", "one-sheet", () => "another-layer").selectionClipboard(),
    ).toBe(clipboard);
    expect(
      store.forEditor("other-project", "one-sheet", () => "active-layer").selectionClipboard(),
    ).toBeNull();
    expect(
      createSessionClipboardStore()
        .forEditor("one-project", "one-sheet", () => "active-layer")
        .selectionClipboard(),
    ).toBeNull();
    let activeLayer = "first-target-layer";
    const destination = store.forEditor("one-project", "other-sheet", () => activeLayer);
    expect(destination.selectionClipboard()?.comps[0]?.layerId).toBe(activeLayer);
    activeLayer = "new-target-layer";
    expect(destination.selectionClipboard()?.comps[0]?.layerId).toBe(activeLayer);
    expect(editor.selectionClipboard()?.comps[0]?.layerId).toBe("original-layer");
  });
});
