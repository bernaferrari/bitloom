import * as Y from "yjs";
import type { CircuitBinding } from "./circuitDoc";
import { USER_TRANSACTION_ORIGIN } from "./transactionOrigins";

export type UndoStack = {
  undoManager: Y.UndoManager;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  destroy: () => void;
};

/** Per-user undo scoped to circuit maps; tracks only local origin transactions. */
export function createUndoStack(
  binding: CircuitBinding,
  origin = USER_TRANSACTION_ORIGIN,
): UndoStack {
  const undoManager = new Y.UndoManager(
    [binding.components, binding.wires, binding.junctions, binding.groups, binding.meta],
    {
      trackedOrigins: new Set([origin]),
      captureTimeout: 300,
    },
  );
  return {
    undoManager,
    undo: () => undoManager.undo(),
    redo: () => undoManager.redo(),
    canUndo: () => undoManager.undoStack.length > 0,
    canRedo: () => undoManager.redoStack.length > 0,
    destroy: () => undoManager.destroy(),
  };
}
