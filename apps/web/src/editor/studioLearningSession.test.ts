import { describe, expect, it, vi } from "vitest";
import {
  createCircuitDoc,
  createUndoStack,
  listComponents,
  placeComponent,
  setComponentFields,
  snapshotCircuit,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { createStudioLearningSession } from "./studioLearningSession";

describe("studio history permissions", () => {
  it("preserves undo and redo entries for viewers and restores editing when authorized", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 24, y: 48 }, { label: "Original" });
    const component = listComponents(binding)[0]!;
    const history = createUndoStack(binding);
    setComponentFields(binding, component.id, { label: "Renamed" });
    let writable = false;
    const onHistoryApplied = vi.fn();
    const session = createStudioLearningSession({
      projectId: "history-permissions",
      learningAssessment: () => null,
      setActiveMissionSignal: vi.fn(),
      listComponents: () => listComponents(binding),
      listWires: () => [],
      setLearningAssessmentResult: vi.fn(),
      setStatus: vi.fn(),
      studyExportedStatus: () => "Exported",
      getUndo: () => history,
      getActiveMission: () => null,
      canMutate: () => writable,
      onHistoryApplied,
    });
    const renamed = snapshotCircuit(binding);
    session.performHistory(false);
    expect(snapshotCircuit(binding)).toEqual(renamed);
    expect(history.canUndo()).toBe(true);
    expect(onHistoryApplied).not.toHaveBeenCalled();
    writable = true;
    session.performHistory(false);
    expect(listComponents(binding)[0]?.label).toBe("Original");
    expect(history.canRedo()).toBe(true);
    expect(onHistoryApplied).toHaveBeenCalledTimes(1);
    writable = false;
    session.performHistory(true);
    expect(listComponents(binding)[0]?.label).toBe("Original");
    expect(history.canRedo()).toBe(true);
    expect(onHistoryApplied).toHaveBeenCalledTimes(1);
    writable = true;
    session.performHistory(true);
    expect(snapshotCircuit(binding)).toEqual(renamed);
    expect(onHistoryApplied).toHaveBeenCalledTimes(2);
    // Empty history shortcuts leave the simulation session and its time untouched.
    session.performHistory(true);
    expect(onHistoryApplied).toHaveBeenCalledTimes(2);
    session.dispose();
    history.destroy();
    binding.doc.destroy();
  });
});
