import { createCircuitId } from "@signal-foundry/core";
import { describe, expect, it } from "vitest";
import { createCircuitDoc, listComponents, listLayers, placeComponent } from "./circuitDoc";
import { createUndoStack } from "./undo";

describe("createUndoStack", () => {
  it("tracks explicit user origin without consuming null-origin metadata transactions", () => {
    const binding = createCircuitDoc(createCircuitId());
    const history = createUndoStack(binding, "local");
    placeComponent(binding, "C-INPUT", { x: 20, y: 20 }, { origin: "local" });
    binding.doc.transact(() => binding.meta.set("checkpoint", "automatic"));

    expect(history.undoManager.undoStack).toHaveLength(1);
    history.undo();
    expect(listComponents(binding)).toHaveLength(0);
    expect(binding.meta.get("checkpoint")).toBe("automatic");
    history.destroy();
  });

  it("does not put lazy default-layer initialization above a user command", () => {
    const binding = createCircuitDoc(createCircuitId());
    const history = createUndoStack(binding);
    placeComponent(binding, "C-INPUT", { x: 20, y: 20 });

    expect(listLayers(binding)).toHaveLength(3);
    expect(history.undoManager.undoStack).toHaveLength(1);
    history.undo();

    expect(listComponents(binding)).toHaveLength(0);
    expect(listLayers(binding)).toHaveLength(3);
    history.destroy();
  });
});
