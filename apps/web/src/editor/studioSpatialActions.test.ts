import { describe, expect, it, vi } from "vitest";
import {
  addWire,
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listWires,
  placeComponent,
  restoreSnapshot,
  setComponentFields,
  setLayers,
} from "@signal-foundry/collab";
import type { CircuitId, ComponentId } from "@signal-foundry/core";
import { Map as YMap } from "yjs";
import { parseCodeBlock } from "@signal-foundry/simulator-js";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import { dispatchUndoableEditorCommand, type EditorCommand } from "./document/commands";
import { componentWorldPins } from "./document/componentGeometry";
import {
  createStudioSpatialActions,
  studioSpatialActionPorts,
  type SpatialPartMove,
} from "./studioSpatialActions";

function workspace() {
  const binding = createCircuitDoc("spatial-edit" as CircuitId, "Spatial edit");
  const undo = createUndoStack(binding);
  const commands = createCollabCommandPorts(binding);
  let allowed = true;
  const layers = [
    { id: "L0", locked: false, visible: true },
    { id: "L1", locked: false, visible: true },
  ];
  let typeId = "C-CODE";
  const cancelWire = vi.fn();
  const finishWire = vi.fn(() => false);
  const origin = vi.fn();
  const selectPart = vi.fn();
  const refresh = vi.fn();
  const setStatus = vi.fn();
  const dispatchCommand = vi.fn((command: EditorCommand): unknown =>
    dispatchUndoableEditorCommand(command, commands, undo.undoManager),
  );
  const actions = createStudioSpatialActions({
    locale: () => "en",
    canMutate: () => allowed,
    components: () => listComponents(binding),
    layers: () => layers,
    pins: (part) => componentWorldPins(part, {}),
    activeLayerId: () => "L1",
    activeLayerLocked: () => layers[1]!.locked,
    placeType: () => typeId,
    armedModule: () => null,
    otherCircuit: () => ({ id: "child-sheet", name: "Clock divider" }),
    grid: 10,
    dispatchPlace: (type, position, options) => {
      const id = dispatchUndoableEditorCommand(
        { type: "component.place", typeId: type, position, options },
        commands,
        undo.undoManager,
      );
      return id ? String(id) : null;
    },
    dispatchCommand,
    selectPart,
    setWireOrigin: origin,
    finishWire,
    cancelWire,
    placed: vi.fn(),
    setStatus,
    refresh,
  });
  return {
    actions,
    binding,
    undo,
    cancelWire,
    finishWire,
    origin,
    selectPart,
    layers,
    dispatchCommand,
    refresh,
    setStatus,
    allow: (value: boolean) => {
      allowed = value;
    },
    lockLayer: () => {
      layers[1]!.locked = true;
    },
    type: (value: string) => {
      typeId = value;
    },
    dispose: () => {
      undo.destroy();
      binding.doc.destroy();
    },
  };
}

describe("same-document spatial editing", () => {
  it("places real code/chips with ordinary defaults, grid and single-step undo", () => {
    const scene = workspace();
    try {
      expect(scene.actions.placePart({ x: 113, y: 207 })).toBe(true);
      const code = listComponents(scene.binding)[0]!;
      expect(code).toMatchObject({
        typeId: "C-CODE",
        x: 110,
        y: 210,
        layerId: "L1",
        label: "block",
      });
      expect(parseCodeBlock(code.code!).inputs.map((port) => port.name)).toEqual(["a", "b"]);
      scene.type("C-SUBCIRCUIT");
      expect(scene.actions.placePart({ x: 310, y: 210 })).toBe(true);
      expect(
        listComponents(scene.binding).find((part) => part.typeId === "C-SUBCIRCUIT"),
      ).toMatchObject({
        refCircuitId: "child-sheet",
        label: "Clock divider",
      });
      scene.undo.undo();
      expect(listComponents(scene.binding)).toEqual([code]);
      scene.undo.undo();
      expect(listComponents(scene.binding)).toEqual([]);
      scene.undo.redo();
      expect(listComponents(scene.binding)).toEqual([code]);
    } finally {
      scene.dispose();
    }
  });
  it("reads current permission and layer locks at mutation time while allowing inspection", () => {
    const scene = workspace();
    try {
      scene.type("C-INPUT");
      scene.actions.placePart({ x: 0, y: 0 });
      const before = listComponents(scene.binding);
      scene.allow(false);
      expect(scene.actions.placePart({ x: 100, y: 100 })).toBe(false);
      scene.actions.selectPart(before[0]!.id);
      expect(scene.selectPart).toHaveBeenLastCalledWith(before[0]!.id);
      scene.allow(true);
      scene.lockLayer();
      expect(scene.actions.placePart({ x: 100, y: 100 })).toBe(false);
      expect(listComponents(scene.binding)).toEqual(before);
      expect(scene.actions.placePart({ x: NaN, y: 0 })).toBe(false);
    } finally {
      scene.dispose();
    }
  });
  it("resolves actual pins and clears bridge origin even when a target is rejected", () => {
    const scene = workspace();
    try {
      scene.type("C-INPUT");
      scene.actions.placePart({ x: 0, y: 0 });
      scene.type("C-OUTPUT");
      scene.actions.placePart({ x: 200, y: 0 });
      const parts = listComponents(scene.binding);
      const source = parts.find((part) => part.typeId === "C-INPUT")!;
      const target = parts.find((part) => part.typeId === "C-OUTPUT")!;
      const from = componentWorldPins(source, {})[0]!;
      const to = componentWorldPins(target, {})[0]!;
      expect(
        scene.actions.connectPins(
          { componentId: target.id, pinId: to.id },
          { componentId: source.id, pinId: from.id },
        ),
      ).toBe(false);
      expect(scene.origin).toHaveBeenCalledWith(
        expect.objectContaining({ compId: target.id, pinId: to.id, dir: "in", width: 1 }),
      );
      expect(scene.finishWire).toHaveBeenCalledWith(
        expect.objectContaining({ compId: source.id, pinId: from.id, dir: "out", width: 1 }),
      );
      expect(scene.cancelWire).toHaveBeenCalledTimes(1);
      expect(
        scene.actions.connectPins(
          { componentId: "deleted", pinId: "out" },
          { componentId: source.id, pinId: from.id },
        ),
      ).toBe(false);
      expect(scene.finishWire).toHaveBeenCalledTimes(1);
    } finally {
      scene.dispose();
    }
  });
});

function connectedParts(scene: ReturnType<typeof workspace>) {
  const source = placeComponent(
    scene.binding,
    "C-INPUT",
    { x: 0, y: 0 },
    { layerId: "L0", groupId: "pair" },
  );
  const target = placeComponent(
    scene.binding,
    "C-OUTPUT",
    { x: 180, y: 0 },
    { layerId: "L1", groupId: "pair" },
  );
  addWire(
    scene.binding,
    [
      { x: 28, y: 14 },
      { x: 180, y: 14 },
    ],
    {
      start: { componentId: source, pinId: "y", role: "source" },
      end: { componentId: target, pinId: "a", role: "target" },
    },
  );
  scene.undo.undoManager.clear();
  const moves: SpatialPartMove[] = listComponents(scene.binding).map((part) => ({
    componentId: part.id,
    from: { x: part.x, y: part.y, layerId: part.layerId! },
    to: { x: part.x + 40, y: part.y + 80 },
  }));
  return { source, target, moves };
}

function authoritativeActions(
  scene: ReturnType<typeof workspace>,
  cached = listComponents(scene.binding),
) {
  return createStudioSpatialActions(
    studioSpatialActionPorts(
      {
        localeId: () => "en",
        getCollaborationController: () => ({ canMutate: () => true }),
        getBinding: () => scene.binding,
        components: () => cached,
        circuitLayers: () => scene.layers,
        dispatchDocumentCommand: scene.dispatchCommand,
        setSelectedIds: vi.fn(),
        setSelectedWireIds: vi.fn(),
        setSelectedGroupId: vi.fn(),
        setStatus: scene.setStatus,
        refresh: scene.refresh,
      },
      () => true,
      vi.fn(() => false),
      8,
    ),
  );
}

describe("spatial direct movement through shared commands", () => {
  it("moves selected parts on their own floors with attached wires and one undo step", () => {
    const scene = workspace();
    try {
      const { moves } = connectedParts(scene);
      const before = { parts: listComponents(scene.binding), wires: listWires(scene.binding) };
      const transactions = vi.fn();
      scene.binding.doc.on("afterTransaction", transactions);
      expect(scene.actions.moveParts(moves)).toBe(true);
      expect(
        listComponents(scene.binding).map((part) => ({
          x: part.x,
          y: part.y,
          layerId: part.layerId,
          groupId: part.groupId,
        })),
      ).toEqual([
        { x: 40, y: 80, layerId: "L0", groupId: "pair" },
        { x: 220, y: 80, layerId: "L1", groupId: "pair" },
      ]);
      const wire = listWires(scene.binding)[0]!;
      expect(wire.points.slice(0, 2)).toEqual([68, 94]);
      expect(wire.points.slice(-2)).toEqual([220, 94]);
      expect(wire.start).toEqual(before.wires[0]!.start);
      expect(wire.end).toEqual(before.wires[0]!.end);
      expect(transactions).toHaveBeenCalledOnce();
      expect(scene.undo.undoManager.undoStack).toHaveLength(1);
      expect(scene.dispatchCommand).toHaveBeenCalledOnce();
      expect(scene.refresh).toHaveBeenCalledOnce();
      expect(scene.setStatus).toHaveBeenLastCalledWith("Moved 2 parts.");
      expect(scene.selectPart).not.toHaveBeenCalled();
      scene.undo.undo();
      expect({ parts: listComponents(scene.binding), wires: listWires(scene.binding) }).toEqual(
        before,
      );
      scene.undo.redo();
      expect(listWires(scene.binding)[0]!.points).toEqual(wire.points);
    } finally {
      scene.dispose();
    }
  });

  it("does not mutate or create history for cancellation, no-op or duplicate IDs", () => {
    const scene = workspace();
    try {
      const { moves } = connectedParts(scene);
      const before = { parts: listComponents(scene.binding), wires: listWires(scene.binding) };
      scene.actions.cancelGesture();
      scene.refresh.mockClear();
      expect(scene.actions.moveParts([])).toBe(false);
      expect(scene.actions.moveParts(moves.map((move) => ({ ...move, to: move.from })))).toBe(
        false,
      );
      expect(scene.actions.moveParts([moves[0]!, moves[0]!])).toBe(false);
      expect({ parts: listComponents(scene.binding), wires: listWires(scene.binding) }).toEqual(
        before,
      );
      expect(scene.undo.canUndo()).toBe(false);
      expect(scene.dispatchCommand).not.toHaveBeenCalled();
      expect(scene.refresh).not.toHaveBeenCalled();
    } finally {
      scene.dispose();
    }
  });

  it.each([
    "readonly",
    "part locked",
    "floor locked",
    "floor hidden",
    "floor deleted",
    "deleted",
    "stale position",
    "stale floor",
    "invalid origin",
    "invalid destination",
  ])("atomically refuses a gesture when its second part is %s", (reason) => {
    const scene = workspace();
    try {
      const { source, target, moves } = connectedParts(scene);
      const rejected = { ...moves[1]! };
      switch (reason) {
        case "readonly":
          scene.allow(false);
          break;
        case "part locked":
          setComponentFields(scene.binding, target, { locked: true }, "remote");
          break;
        case "floor locked":
          scene.layers[1]!.locked = true;
          break;
        case "floor hidden":
          scene.layers[1]!.visible = false;
          break;
        case "floor deleted":
          scene.layers.pop();
          break;
        case "deleted":
          scene.binding.doc.transact(() => scene.binding.components.delete(target), "remote");
          break;
        case "stale position":
          setComponentFields(scene.binding, target, { x: 184 }, "remote");
          break;
        case "stale floor":
          setComponentFields(scene.binding, target, { layerId: "L0" }, "remote");
          break;
        case "invalid origin":
          rejected.from = { ...rejected.from, x: NaN };
          break;
        case "invalid destination":
          rejected.to = { x: Infinity, y: 80 };
          break;
      }
      const before = { parts: listComponents(scene.binding), wires: listWires(scene.binding) };
      expect(scene.actions.moveParts([moves[0]!, rejected])).toBe(false);
      expect({ parts: listComponents(scene.binding), wires: listWires(scene.binding) }).toEqual(
        before,
      );
      expect(listComponents(scene.binding).find((part) => part.id === source)).toMatchObject({
        x: 0,
        y: 0,
      });
      expect(scene.undo.canUndo()).toBe(false);
      expect(scene.dispatchCommand).not.toHaveBeenCalled();
      expect(scene.refresh).not.toHaveBeenCalled();
    } finally {
      scene.dispose();
    }
  });

  it("checks the component's own floor live without blocking an unlocked inactive floor", () => {
    const scene = workspace();
    try {
      const { source, target, moves } = connectedParts(scene);
      scene.layers[1]!.locked = true;
      expect(scene.actions.canMovePart(source)).toBe(true);
      expect(scene.actions.canMovePart(target)).toBe(false);
      expect(scene.actions.moveParts([moves[0]!])).toBe(true);
      scene.layers[0]!.visible = false;
      expect(scene.actions.canMovePart(source)).toBe(false);
      scene.layers[0]!.visible = true;
      scene.layers[0]!.locked = true;
      expect(scene.actions.canMovePart(source)).toBe(false);
      expect(scene.actions.canMovePart("deleted")).toBe(false);
    } finally {
      scene.dispose();
    }
  });

  it("uses the real adapter's live hydration and permission checks and preserves selection", () => {
    const scene = workspace();
    let ready = true,
      allowed = true;
    try {
      const { source, moves } = connectedParts(scene);
      const setSelectedIds = vi.fn(),
        setSelectedWireIds = vi.fn(),
        setSelectedGroupId = vi.fn();
      const actions = createStudioSpatialActions(
        studioSpatialActionPorts(
          {
            localeId: () => "en",
            getCollaborationController: () => ({ canMutate: () => allowed }),
            components: () => listComponents(scene.binding),
            circuitLayers: () => scene.layers,
            dispatchDocumentCommand: scene.dispatchCommand,
            setSelectedIds,
            setSelectedWireIds,
            setSelectedGroupId,
            setStatus: scene.setStatus,
            refresh: scene.refresh,
          },
          () => ready,
          vi.fn(() => false),
          8,
        ),
      );
      ready = false;
      expect(actions.canMovePart(source)).toBe(false);
      expect(actions.moveParts(moves)).toBe(false);
      ready = true;
      allowed = false;
      expect(actions.canMovePart(source)).toBe(false);
      expect(actions.moveParts(moves)).toBe(false);
      allowed = true;
      expect(actions.canMovePart(source)).toBe(true);
      expect(actions.moveParts(moves)).toBe(true);
      expect(setSelectedIds).not.toHaveBeenCalled();
      expect(setSelectedWireIds).not.toHaveBeenCalled();
      expect(setSelectedGroupId).not.toHaveBeenCalled();
      expect(scene.undo.undoManager.undoStack).toHaveLength(1);
    } finally {
      scene.dispose();
    }
  });

  it("does not report a rejected document command as a successful drag", () => {
    const scene = workspace();
    try {
      const { moves } = connectedParts(scene);
      scene.dispatchCommand.mockImplementationOnce(() => null);
      expect(scene.actions.moveParts(moves)).toBe(false);
      expect(scene.undo.canUndo()).toBe(false);
      expect(scene.setStatus).not.toHaveBeenCalled();
      expect(scene.refresh).not.toHaveBeenCalled();
    } finally {
      scene.dispose();
    }
  });

  it("rejects remote position and floor-lock edits before the render cache refreshes", () => {
    const scene = workspace();
    try {
      const { source, moves } = connectedParts(scene);
      const cached = listComponents(scene.binding);
      setLayers(
        scene.binding,
        scene.layers.map((layer) => ({ ...layer, name: layer.id })),
        "system",
      );
      const actions = createStudioSpatialActions(
        studioSpatialActionPorts(
          {
            localeId: () => "en",
            getCollaborationController: () => ({ canMutate: () => true }),
            getBinding: () => scene.binding,
            components: () => cached,
            circuitLayers: () => scene.layers,
            dispatchDocumentCommand: scene.dispatchCommand,
            setSelectedIds: vi.fn(),
            setSelectedWireIds: vi.fn(),
            setSelectedGroupId: vi.fn(),
            setStatus: scene.setStatus,
            refresh: scene.refresh,
          },
          () => true,
          vi.fn(() => false),
          8,
        ),
      );
      setComponentFields(scene.binding, source, { x: 8 }, "remote");
      expect(actions.moveParts(moves)).toBe(false);
      expect(cached[0]!.x).toBe(0);
      setComponentFields(scene.binding, source, { x: 0 }, "remote");
      setLayers(
        scene.binding,
        scene.layers.map((layer) => ({ ...layer, name: layer.id, locked: layer.id === "L0" })),
        "remote",
      );
      const transactions = vi.fn();
      scene.binding.doc.on("afterTransaction", transactions);
      expect(actions.canMovePart(source)).toBe(false);
      expect(actions.moveParts(moves)).toBe(false);
      expect(scene.layers[0]!.locked).toBe(false);
      expect(transactions).not.toHaveBeenCalled();
      expect(scene.undo.canUndo()).toBe(false);
      expect(scene.dispatchCommand).not.toHaveBeenCalled();
      expect(scene.refresh).not.toHaveBeenCalled();
      expect(listComponents(scene.binding).find((part) => part.id === source)).toMatchObject({
        x: 0,
        y: 0,
      });
    } finally {
      scene.dispose();
    }
  });

  it("checks a thousand selected parts without walking or sorting the entire document per part", () => {
    const scene = workspace();
    try {
      restoreSnapshot(
        scene.binding,
        {
          components: Array.from({ length: 1000 }, (_, index) => ({
            id: `part-${index}` as ComponentId,
            typeId: "C-INPUT",
            x: index * 40,
            y: 0,
            layerId: "L0",
          })),
          layers: scene.layers.map((layer) => ({ ...layer, name: layer.id })),
        },
        "remote",
      );
      const cached = listComponents(scene.binding);
      const actions = authoritativeActions(scene, cached);
      const walks = vi.spyOn(scene.binding.components, "forEach");
      for (const part of cached) expect(actions.canMovePart(part.id)).toBe(true);
      expect(walks).not.toHaveBeenCalled();
      const part = cached[500]!;
      setComponentFields(scene.binding, part.id, { locked: true }, "remote");
      expect(actions.canMovePart(part.id)).toBe(false);
      setComponentFields(scene.binding, part.id, { locked: false, x: part.x + 8 }, "remote");
      expect(
        actions.moveParts([
          {
            componentId: part.id,
            from: { x: part.x, y: part.y, layerId: "L0" },
            to: { x: part.x + 16, y: 8 },
          },
        ]),
      ).toBe(false);
      // Release still takes one complete fresh snapshot and rejects the stale pose.
      expect(walks).toHaveBeenCalledOnce();
      expect(scene.dispatchCommand).not.toHaveBeenCalled();
      expect(scene.undo.canUndo()).toBe(false);
    } finally {
      scene.dispose();
    }
  });

  it("reads replaced canonical component and floor maps before the binding handles recover", () => {
    const scene = workspace();
    try {
      const { source } = connectedParts(scene);
      const actions = authoritativeActions(scene);
      const previousComponents = scene.binding.components,
        previousMeta = scene.binding.meta;
      const root = scene.binding.doc.getMap("circuit");
      const part = new YMap<unknown>([
        ["id", source],
        ["typeId", "C-INPUT"],
        ["x", 0],
        ["y", 0],
        ["layerId", "L0"],
        ["locked", true],
      ]);
      const components = new YMap<YMap<unknown>>([[source, part]]);
      scene.binding.doc.transact(() => root.set("components", components), "remote");
      expect(scene.binding.components).toBe(previousComponents);
      expect(actions.canMovePart(source)).toBe(false);
      scene.binding.doc.transact(() => part.set("locked", false), "remote");
      expect(actions.canMovePart(source)).toBe(true);
      const meta = new YMap<unknown>([["layers", [{ id: "L0", visible: false, locked: false }]]]);
      scene.binding.doc.transact(() => root.set("meta", meta), "remote");
      expect(scene.binding.meta).toBe(previousMeta);
      expect(actions.canMovePart(source)).toBe(false);
      scene.binding.doc.transact(
        () => meta.set("layers", [{ id: "L0", visible: true, locked: false }]),
        "remote",
      );
      expect(actions.canMovePart(source)).toBe(true);
      expect(scene.binding.components).toBe(previousComponents);
      expect(scene.binding.meta).toBe(previousMeta);
      expect(scene.dispatchCommand).not.toHaveBeenCalled();
      expect(scene.undo.canUndo()).toBe(false);
    } finally {
      scene.dispose();
    }
  });
});
