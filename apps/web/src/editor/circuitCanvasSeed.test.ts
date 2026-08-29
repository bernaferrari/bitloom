import { describe, expect, it } from "vitest";
import {
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listWires,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { demoSeedSpec } from "./circuitCanvasModel";
import { applyDemoCanvasSeed, demoCanvasSeedCommand } from "./circuitCanvasSeed";
import { createCollabCommandPorts } from "./document/collabCommandPorts";

function binding(name = "seed-test") {
  return createCircuitDoc(name as CircuitId, name);
}

describe("demo canvas seed", () => {
  it("is one batch that matches the authored demo geometry", () => {
    const seed = demoSeedSpec();
    expect(demoCanvasSeedCommand()).toEqual({
      type: "batch",
      commands: [
        ...seed.components.map((component) => ({
          type: "component.place",
          typeId: component.typeId,
          position: component.pos,
          options: {
            ...(component.props?.label ? { label: component.props.label } : {}),
          },
        })),
        ...seed.wires.map((points) => ({
          type: "wire.add",
          points,
          options: {},
        })),
      ],
    });
  });

  it("seeds an empty unloaded document and undoes the whole board in one step", () => {
    const doc = binding();
    const undo = createUndoStack(doc);
    const ports = createCollabCommandPorts(doc);
    expect(
      applyDemoCanvasSeed({
        loaded: false,
        componentCount: 0,
        ports,
        history: { stopCapturing: () => undo.undoManager.stopCapturing() },
      }),
    ).toBe(true);
    expect(listComponents(doc).map((component) => component.typeId)).toEqual([
      "C-INPUT",
      "C-NOT",
      "C-OUTPUT",
    ]);
    expect(listWires(doc)).toHaveLength(2);

    undo.undo();
    expect(listComponents(doc)).toHaveLength(0);
    expect(listWires(doc)).toHaveLength(0);
    undo.destroy();
    doc.doc.destroy();
  });

  it("does not reseed a persisted or already-populated document", () => {
    const persisted = binding("persisted");
    const ports = createCollabCommandPorts(persisted);
    expect(applyDemoCanvasSeed({ loaded: true, componentCount: 0, ports })).toBe(false);
    expect(listComponents(persisted)).toHaveLength(0);

    applyDemoCanvasSeed({ loaded: false, componentCount: 0, ports });
    expect(
      applyDemoCanvasSeed({
        loaded: false,
        componentCount: listComponents(persisted).length,
        ports,
      }),
    ).toBe(false);
    expect(listComponents(persisted)).toHaveLength(3);
    persisted.doc.destroy();
  });
});
