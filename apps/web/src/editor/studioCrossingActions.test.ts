import { describe, expect, it, vi } from "vitest";
import {
  addWire,
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listJunctions,
  listWires,
  type CircuitBinding,
} from "@signal-foundry/collab";
import { createStudioCrossingActions } from "./studioCrossingActions";
import type { StudioShellPort } from "./studioShellPort";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import { dispatchUndoableEditorCommand, type EditorCommand } from "./document/commands";

describe("live crossing action ownership", () => {
  it("reads the hydrated shell and saved junction each time instead of keeping initial binding state", () => {
    const binding = createCircuitDoc("hydrated-crossing");
    const h = addWire(binding, [
      { x: 0, y: 40 },
      { x: 120, y: 40 },
    ]);
    const v = addWire(binding, [
      { x: 60, y: 0 },
      { x: 60, y: 80 },
    ]);
    const undo = createUndoStack(binding);
    let activeBinding: CircuitBinding | undefined;
    let ready = false;
    let revision = 0;
    const refresh = vi.fn(() => {
      revision++;
    });
    const runSim = vi.fn();
    const setStatus = vi.fn();
    const dispatch = vi.fn((command: EditorCommand) =>
      dispatchUndoableEditorCommand(command, createCollabCommandPorts(binding), undo.undoManager),
    );
    const shell = () =>
      ({
        binding: activeBinding,
        wires: () => listWires(binding),
        components: () => listComponents(binding),
        documentRevision: () => revision,
        canMutate: () => ready,
        circuitLayers: () => [{ id: "L0", visible: true }],
        selectedWireIds: () => [h, v],
        selectedIds: () => [],
        dispatchDocumentCommand: dispatch,
        refresh,
        simRunning: () => true,
        runSim,
        setStatus,
        localeId: () => "en",
      }) as unknown as StudioShellPort;
    const actions = createStudioCrossingActions(shell);
    try {
      expect(actions.analysis()).toEqual({ kind: "blocked", reason: "permission" });
      actions.change();
      expect(dispatch).not.toHaveBeenCalled();
      activeBinding = binding;
      ready = true;
      expect(actions.analysis()).toMatchObject({ kind: "join", point: { x: 60, y: 40 } });
      actions.change();
      expect(listJunctions(binding)).toHaveLength(1);
      const junctionId = listJunctions(binding)[0]!.id;
      expect(actions.analysis()).toMatchObject({ kind: "separate", junctionId });
      expect(undo.undoManager.undoStack).toHaveLength(1);
      expect(runSim).toHaveBeenCalledOnce();
      actions.change();
      expect(listJunctions(binding)).toHaveLength(0);
      expect(undo.undoManager.undoStack).toHaveLength(2);
      expect(actions.analysis()).toMatchObject({ kind: "join" });
      expect(setStatus).toHaveBeenLastCalledWith(
        "Junction removed. The crossing wires are separate. Undo to rejoin them.",
      );
      undo.undo();
      expect(actions.analysis()).toMatchObject({ kind: "separate", junctionId });
      ready = false;
      actions.change();
      expect(listJunctions(binding)).toHaveLength(1);
      expect(dispatch).toHaveBeenCalledTimes(2);
      expect(runSim).toHaveBeenCalledTimes(2);
    } finally {
      undo.destroy();
      binding.doc.destroy();
    }
  });
});
