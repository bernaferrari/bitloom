import { describe, expect, it, vi } from "vitest";
import {
  dispatchEditorCommand,
  dispatchUndoableEditorCommand,
  type EditorCommandPorts,
} from "./commands";
import type { ComponentId, WireId } from "@signal-foundry/core";
import type { CircuitId } from "@signal-foundry/core";
import {
  addWire,
  createCircuitDoc,
  createUndoStack,
  deleteComponent,
  deleteWire,
  listComponents,
  listWires,
  moveComponent,
  placeComponent,
  setComponentFields,
  setWireFields,
} from "@signal-foundry/collab";

function ports(): EditorCommandPorts {
  return {
    placeComponent: vi.fn(() => "component-1" as ComponentId),
    moveComponent: vi.fn(),
    deleteComponent: vi.fn(),
    updateComponent: vi.fn(),
    addWire: vi.fn(() => "wire-1" as WireId),
    updateWire: vi.fn(),
    deleteWire: vi.fn(),
    transact: vi.fn((_origin, run) => run()),
  };
}

describe("editor command dispatcher", () => {
  it("dispatches component mutations through document ports", () => {
    const target = ports();
    expect(
      dispatchEditorCommand(
        {
          type: "component.place",
          typeId: "C-NOT",
          position: { x: 20, y: 30 },
          options: { layerId: "L1" },
        },
        target,
      ),
    ).toBe("component-1");
    dispatchEditorCommand(
      { type: "component.move", id: "component-1" as ComponentId, position: { x: 40, y: 50 } },
      target,
    );
    dispatchEditorCommand({ type: "component.delete", id: "component-1" as ComponentId }, target);
    dispatchEditorCommand(
      {
        type: "component.update",
        id: "component-1" as ComponentId,
        fields: { rotation: 90, locked: true },
      },
      target,
    );
    expect(target.placeComponent).toHaveBeenCalledWith(
      "C-NOT",
      { x: 20, y: 30 },
      { layerId: "L1" },
    );
    expect(target.moveComponent).toHaveBeenCalledWith("component-1", { x: 40, y: 50 }, undefined);
    expect(target.deleteComponent).toHaveBeenCalledWith("component-1", undefined);
    expect(target.updateComponent).toHaveBeenCalledWith(
      "component-1",
      { rotation: 90, locked: true },
      undefined,
    );
  });

  it("dispatches wire mutations and returns created ids", () => {
    const target = ports();
    const points = [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
    ];
    expect(
      dispatchEditorCommand({ type: "wire.add", points, options: { bitWidth: 8 } }, target),
    ).toBe("wire-1");
    dispatchEditorCommand(
      { type: "wire.update", id: "wire-1" as WireId, fields: { label: "data", bitWidth: 8 } },
      target,
    );
    dispatchEditorCommand(
      { type: "wire.delete", id: "wire-1" as WireId, origin: "keyboard" },
      target,
    );
    expect(target.addWire).toHaveBeenCalledWith(points, { bitWidth: 8 });
    expect(target.updateWire).toHaveBeenCalledWith(
      "wire-1",
      { label: "data", bitWidth: 8 },
      undefined,
    );
    expect(target.deleteWire).toHaveBeenCalledWith("wire-1", "keyboard");
  });

  it("runs a multi-object edit in one transaction", () => {
    const target = ports();
    dispatchEditorCommand(
      {
        type: "batch",
        commands: [
          { type: "component.move", id: "a" as ComponentId, position: { x: 10, y: 20 } },
          { type: "component.move", id: "b" as ComponentId, position: { x: 30, y: 40 } },
        ],
      },
      target,
    );
    expect(target.transact).toHaveBeenCalledTimes(1);
    expect(target.transact).toHaveBeenCalledWith("local", expect.any(Function));
    expect(target.moveComponent).toHaveBeenCalledTimes(2);
  });

  it("undoes and redoes a batched multi-move as one document change", () => {
    const binding = createCircuitDoc("commands-test" as CircuitId, "Commands test");
    const first = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const second = placeComponent(binding, "C-OUTPUT", { x: 100, y: 0 });
    const undo = createUndoStack(binding);
    const target: EditorCommandPorts = {
      placeComponent: (typeId, position, options) =>
        placeComponent(binding, typeId, position, options),
      moveComponent: (id, position, origin) => moveComponent(binding, id, position, origin),
      deleteComponent: (id, origin) => deleteComponent(binding, id, origin),
      updateComponent: (id, fields, origin) => setComponentFields(binding, id, fields, origin),
      addWire: (points, options) => addWire(binding, points, options),
      updateWire: (id, fields, origin) =>
        setWireFields(
          binding,
          id,
          {
            ...fields,
            ...(fields.points
              ? { points: fields.points.flatMap((point) => [point.x, point.y]) }
              : {}),
          },
          origin,
        ),
      deleteWire: (id, origin) => deleteWire(binding, id, origin),
      transact: (origin, run) => binding.doc.transact(run, origin),
    };

    dispatchEditorCommand(
      {
        type: "batch",
        commands: [
          { type: "component.move", id: first, position: { x: 20, y: 30 } },
          { type: "component.move", id: second, position: { x: 120, y: 30 } },
        ],
      },
      target,
    );
    expect(listComponents(binding).map(({ x, y }) => ({ x, y }))).toEqual([
      { x: 20, y: 30 },
      { x: 120, y: 30 },
    ]);

    undo.undo();
    expect(listComponents(binding).map(({ x, y }) => ({ x, y }))).toEqual([
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ]);
    undo.redo();
    expect(listComponents(binding).map(({ x, y }) => ({ x, y }))).toEqual([
      { x: 20, y: 30 },
      { x: 120, y: 30 },
    ]);
    undo.destroy();
  });

  it("undoes and redoes one segment reroute as one document change", () => {
    const binding = createCircuitDoc("wire-reroute-test" as CircuitId, "Wire reroute");
    const wireId = addWire(binding, [
      { x: 0, y: 0 },
      { x: 80, y: 0 },
    ]);
    const undo = createUndoStack(binding);
    const target: EditorCommandPorts = {
      ...ports(),
      updateWire: (id, fields, origin) =>
        setWireFields(
          binding,
          id,
          {
            ...fields,
            ...(fields.points
              ? { points: fields.points.flatMap((point) => [point.x, point.y]) }
              : {}),
          },
          origin,
        ),
    };
    const points = [
      { x: 0, y: 0 },
      { x: 0, y: 40 },
      { x: 80, y: 40 },
      { x: 80, y: 0 },
    ];
    dispatchUndoableEditorCommand({ type: "wire.update", id: wireId, fields: { points } }, target, {
      stopCapturing: () => undo.undoManager.stopCapturing(),
    });
    expect(listWires(binding)[0]?.points).toEqual([0, 0, 0, 40, 80, 40, 80, 0]);
    undo.undo();
    expect(listWires(binding)[0]?.points).toEqual([0, 0, 80, 0]);
    undo.redo();
    expect(listWires(binding)[0]?.points).toEqual([0, 0, 0, 40, 80, 40, 80, 0]);
    undo.destroy();
  });

  it("keeps immediate placement and paste as separate undo items", () => {
    const binding = createCircuitDoc("capture-boundary-test" as CircuitId, "Capture boundary");
    const undo = createUndoStack(binding);
    const target: EditorCommandPorts = {
      placeComponent: (typeId, position, options) =>
        placeComponent(binding, typeId, position, options),
      moveComponent: (id, position, origin) => moveComponent(binding, id, position, origin),
      deleteComponent: (id, origin) => deleteComponent(binding, id, origin),
      updateComponent: (id, fields, origin) => setComponentFields(binding, id, fields, origin),
      addWire: (points, options) => addWire(binding, points, options),
      updateWire: (id, fields, origin) =>
        setWireFields(
          binding,
          id,
          {
            ...fields,
            ...(fields.points
              ? { points: fields.points.flatMap((point) => [point.x, point.y]) }
              : {}),
          },
          origin,
        ),
      deleteWire: (id, origin) => deleteWire(binding, id, origin),
      transact: (origin, run) => binding.doc.transact(run, origin),
    };
    const history = { stopCapturing: () => undo.undoManager.stopCapturing() };

    dispatchUndoableEditorCommand(
      { type: "component.place", typeId: "C-INPUT", position: { x: 0, y: 0 } },
      target,
      history,
    );
    dispatchUndoableEditorCommand(
      {
        type: "batch",
        commands: [
          { type: "component.place", typeId: "C-INPUT", position: { x: 20, y: 20 } },
          { type: "component.place", typeId: "C-OUTPUT", position: { x: 100, y: 20 } },
        ],
      },
      target,
      history,
    );
    expect(listComponents(binding)).toHaveLength(3);

    undo.undo();
    expect(listComponents(binding)).toHaveLength(1);
    undo.undo();
    expect(listComponents(binding)).toHaveLength(0);
    undo.destroy();
  });

  it("undoes a packed source value update independently", () => {
    const binding = createCircuitDoc("packed-value-undo-test" as CircuitId, "Packed value undo");
    const componentId = placeComponent(
      binding,
      "C-BUS8-INPUT",
      { x: 0, y: 0 },
      {
        inputValue: "10100101",
      },
    );
    const undo = createUndoStack(binding);
    const target: EditorCommandPorts = {
      placeComponent: (typeId, position, options) =>
        placeComponent(binding, typeId, position, options),
      moveComponent: (id, position, origin) => moveComponent(binding, id, position, origin),
      deleteComponent: (id, origin) => deleteComponent(binding, id, origin),
      updateComponent: (id, fields, origin) => setComponentFields(binding, id, fields, origin),
      addWire: (points, options) => addWire(binding, points, options),
      updateWire: (id, fields, origin) =>
        setWireFields(
          binding,
          id,
          {
            ...fields,
            ...(fields.points
              ? { points: fields.points.flatMap((point) => [point.x, point.y]) }
              : {}),
          },
          origin,
        ),
      deleteWire: (id, origin) => deleteWire(binding, id, origin),
      transact: (origin, run) => binding.doc.transact(run, origin),
    };
    const history = { stopCapturing: () => undo.undoManager.stopCapturing() };

    dispatchUndoableEditorCommand(
      {
        type: "component.update",
        id: componentId,
        fields: { inputValue: "10100110" },
      },
      target,
      history,
    );
    expect(listComponents(binding)[0]?.inputValue).toBe("10100110");

    undo.undo();
    expect(listComponents(binding)[0]?.inputValue).toBe("10100101");
    undo.redo();
    expect(listComponents(binding)[0]?.inputValue).toBe("10100110");
    undo.destroy();
  });
});
