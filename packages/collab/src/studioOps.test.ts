import * as Y from "yjs";
import { describe, expect, it } from "vitest";
import { createCircuitDoc, listComponents, placeComponent, setComponentFields } from "./circuitDoc";
import { groupComponents, listGroups, moveGroup, ungroup } from "./studioOps";
import { createUndoStack } from "./undo";

describe("group membership follows the saved components", () => {
  it("accepts exact mixed-size and quarter-turn bounds without a catalog dependency", () => {
    const binding = createCircuitDoc("resolved-group");
    const a = placeComponent(binding, "C-ROM4", { x: 10, y: 20 }, { groupId: "g_sizes" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 60 }, { groupId: "g_sizes" });
    const resolver = (component: { id: string; rotation: number }) => component.id === a
      ? component.rotation === 90 ? { w: 180, h: 60 } : { w: 60, h: 180 }
      : { w: 28, h: 28 };
    expect(listGroups(binding, resolver)[0]).toMatchObject({ x: 2, y: 12, w: 194, h: 196 });
    setComponentFields(binding, a, { rotation: 90 });
    expect(listGroups(binding, resolver)[0]).toMatchObject({ x: 2, y: 12, w: 196, h: 84 });
    expect(listGroups(binding)[0]).toMatchObject({ x: 2, y: 12, w: 214, h: 96 });
    binding.doc.destroy();
  });
  it("loads field-backed groups after real document reload and preserves locked members", () => {
    const source = createCircuitDoc("field-group");
    const a = placeComponent(source, "C-INPUT", { x: 0, y: 0 }, { groupId: "g_imported" });
    const b = placeComponent(source, "C-OUTPUT", { x: 100, y: 0 }, {
      groupId: "g_imported", locked: true,
    });
    const loaded = createCircuitDoc("field-group", "Loaded", { initialize: false });
    Y.applyUpdate(loaded.doc, Y.encodeStateAsUpdate(source.doc));
    expect(listGroups(loaded)).toMatchObject([{ id: "g_imported", memberIds: [a, b] }]);
    moveGroup(loaded, "g_imported", 20, 30);
    expect(listComponents(loaded)).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: a, x: 20, y: 30 }),
      expect.objectContaining({ id: b, x: 100, y: 0 }),
    ]));
    ungroup(loaded, "g_imported");
    expect(listGroups(loaded)).toMatchObject([{ id: "g_imported", memberIds: [b] }]);
    source.doc.destroy();
    loaded.doc.destroy();
  });

  it("keeps named canonical groups and restores names/membership through undo and reload", () => {
    const binding = createCircuitDoc("named-group");
    const a = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const b = placeComponent(binding, "C-OUTPUT", { x: 100, y: 0 });
    const history = createUndoStack(binding);
    const group = groupComponents(binding, [a, b], "Carry logic")!;
    expect(listGroups(binding)[0]).toMatchObject({ name: "Carry logic", memberIds: [a, b] });
    history.undoManager.stopCapturing();
    ungroup(binding, group.id);
    expect(listGroups(binding)).toEqual([]);
    history.undo();
    expect(listGroups(binding)[0]).toMatchObject({ name: "Carry logic", memberIds: [a, b] });
    const loaded = createCircuitDoc("named-group", "Loaded", { initialize: false });
    Y.applyUpdate(loaded.doc, Y.encodeStateAsUpdate(binding.doc));
    expect(listGroups(loaded)[0]).toMatchObject({ name: "Carry logic", memberIds: [a, b] });
    setComponentFields(binding, b, { locked: true });
    ungroup(binding, group.id);
    expect(listGroups(binding)[0]).toMatchObject({ name: "Carry logic", memberIds: [b] });
    history.destroy();
    binding.doc.destroy();
    loaded.doc.destroy();
  });
});
