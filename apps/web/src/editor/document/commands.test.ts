import { describe, expect, it, vi } from "vitest";
import { dispatchEditorCommand, type EditorCommandPorts } from "./commands";

function ports(): EditorCommandPorts {
  return {
    placeComponent: vi.fn(() => "component-1"),
    moveComponent: vi.fn(),
    deleteComponent: vi.fn(),
    addWire: vi.fn(() => "wire-1"),
    deleteWire: vi.fn(),
  };
}

describe("editor command dispatcher", () => {
  it("dispatches component mutations through document ports", () => {
    const target = ports();
    expect(dispatchEditorCommand({
      type: "component.place",
      typeId: "C-NOT",
      position: { x: 20, y: 30 },
      options: { layerId: "L1" },
    }, target)).toBe("component-1");
    dispatchEditorCommand({ type: "component.move", id: "component-1", position: { x: 40, y: 50 } }, target);
    dispatchEditorCommand({ type: "component.delete", id: "component-1" }, target);
    expect(target.placeComponent).toHaveBeenCalledWith("C-NOT", { x: 20, y: 30 }, { layerId: "L1" });
    expect(target.moveComponent).toHaveBeenCalledWith("component-1", { x: 40, y: 50 }, undefined);
    expect(target.deleteComponent).toHaveBeenCalledWith("component-1", undefined);
  });

  it("dispatches wire mutations and returns created ids", () => {
    const target = ports();
    const points = [{ x: 0, y: 0 }, { x: 20, y: 0 }];
    expect(dispatchEditorCommand({ type: "wire.add", points, options: { bitWidth: 8 } }, target)).toBe("wire-1");
    dispatchEditorCommand({ type: "wire.delete", id: "wire-1", origin: "keyboard" }, target);
    expect(target.addWire).toHaveBeenCalledWith(points, { bitWidth: 8 });
    expect(target.deleteWire).toHaveBeenCalledWith("wire-1", "keyboard");
  });
});
