import { describe, expect, it } from "vitest";
import {
  addJunction,
  addWire,
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listJunctions,
  listWires,
  placeComponent,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { createCollabCommandPorts } from "../document/collabCommandPorts";
import { dispatchUndoableEditorCommand } from "../document/commands";
import { componentWorldPins } from "../document/componentGeometry";
import { buildConnectivityNets } from "../wiring/connectivity";
import { createSelectionClipboard, pasteSelectionCommands } from "./clipboard";
import { createSessionClipboardStore } from "./sessionClipboard";

function branchingCircuit() {
  const binding = createCircuitDoc("branch-source" as CircuitId, "Branch");
  const source = placeComponent(
    binding,
    "C-BUS8-INPUT",
    { x: 0, y: 0 },
    { layerId: "source-layer" },
  );
  const target = placeComponent(
    binding,
    "C-BUS8-OUTPUT",
    { x: 180, y: 0 },
    { layerId: "source-layer" },
  );
  const branch = placeComponent(
    binding,
    "C-BUS8-OUTPUT",
    { x: 180, y: 100 },
    { layerId: "source-layer" },
  );
  const components = [source, target, branch].map((id) =>
    listComponents(binding).find((component) => component.id === id)!,
  );
  const pins = components.map((component) => ({
    id: component.id,
    pins: componentWorldPins(component, {}),
  }));
  const junction = { x: 100, y: pins[0]!.pins[0]!.y };
  const wires = pins.map((owner, i) =>
    addWire(
      binding,
      i === 0
        ? [owner.pins[0]!, junction]
        : [junction, { x: junction.x, y: owner.pins[0]!.y }, owner.pins[0]!],
      {
        bitWidth: 8,
        label: "DATA",
        layerId: "source-layer",
        ...(i === 0
          ? {
              start: {
                componentId: components[i]!.id,
                pinId: owner.pins[0]!.id,
                role: "source" as const,
              },
            }
          : {
              end: {
                componentId: components[i]!.id,
                pinId: owner.pins[0]!.id,
                role: "target" as const,
              },
            }),
      },
    ),
  );
  const junctionId = addJunction(binding, junction, wires);
  return { binding, components, pins, wires, junctionId };
}

describe("clipboard branching nets", () => {
  it("remaps an entire branching bus and junction across sheets with one undo", () => {
    const source = branchingCircuit();
    const target = createCircuitDoc("branch-target" as CircuitId, "Target");
    const store = createSessionClipboardStore();
    store
      .forEditor("project", "source", () => "source-layer")
      .setSelectionClipboard(
        createSelectionClipboard(
          source.components,
          listWires(source.binding),
          source.pins,
          1,
          listJunctions(source.binding),
        )!,
      );
    const clipboard = store
      .forEditor("project", "target", () => "target-layer")
      .selectionClipboard()!;
    expect(clipboard.wires).toHaveLength(3);
    expect(clipboard.junctions).toHaveLength(1);
    const paste = pasteSelectionCommands(clipboard, { x: 300, y: 200 });
    const undo = createUndoStack(target);
    dispatchUndoableEditorCommand(
      { type: "batch", commands: paste.commands },
      createCollabCommandPorts(target),
      undo.undoManager,
    );
    const wires = listWires(target);
    const junctions = listJunctions(target);
    expect(wires).toHaveLength(3);
    expect(
      wires.every(
        (wire) => wire.layerId === "target-layer" && wire.bitWidth === 8 && wire.label === "DATA",
      ),
    ).toBe(true);
    expect(junctions).toHaveLength(1);
    expect(junctions[0]!.id).not.toBe(source.junctionId);
    expect(new Set(junctions[0]!.wireIds)).toEqual(new Set(wires.map((wire) => wire.id)));
    expect(wires.every((wire) => wire.junctionIds?.includes(junctions[0]!.id))).toBe(true);
    expect(buildConnectivityNets(wires, junctions)).toMatchObject([
      {
        endpoints: expect.arrayContaining(
          paste.componentIds.map((componentId) => expect.objectContaining({ componentId })),
        ),
        junctionIds: [junctions[0]!.id],
      },
    ]);
    expect(undo.undoManager.undoStack).toHaveLength(1);
    undo.undo();
    expect(listComponents(target)).toEqual([]);
    expect(listWires(target)).toEqual([]);
    expect(listJunctions(target)).toEqual([]);
    expect(new Set(listWires(source.binding).map((wire) => wire.id))).toEqual(
      new Set(source.wires),
    );
    undo.destroy();
  });

  it("omits the branch to an unselected component and removes its stale reference", () => {
    const source = branchingCircuit();
    const clipboard = createSelectionClipboard(
      source.components.slice(0, 2),
      listWires(source.binding),
      source.pins,
      1,
      listJunctions(source.binding),
    )!;
    expect(clipboard.wires).toHaveLength(2);
    expect(new Set(clipboard.junctions?.[0]?.wireIds)).toEqual(new Set(source.wires.slice(0, 2)));
  });
});
