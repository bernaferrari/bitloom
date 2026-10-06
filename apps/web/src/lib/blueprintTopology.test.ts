import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addJunction,
  addWire,
  createCircuitDoc,
  createUndoStack,
  getActiveLayerId,
  listLayers,
  placeComponent,
  setActiveLayerId,
  setLayers,
  snapshotCircuit,
  type CircuitBinding,
  type YComponent,
  type YJunction,
  type YWire,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { JsEngine, netlistFromCircuit, PackedEngineV2 } from "@signal-foundry/simulator-js";
import { createCollabCommandPorts } from "../editor/document/collabCommandPorts";
import {
  dispatchUndoableEditorCommand,
  type BatchEditorCommand,
} from "../editor/document/commands";
import { buildPackedStudioNetlist } from "../editor/simulation/packedStudioNetlist";
import { createStudioBlueprintModuleActions } from "../editor/studioBlueprintModuleActions";
import { fromProjectCircuit, toProjectCircuit } from "../editor/workspace/projectSnapshot";
import {
  buildBlueprintPlacement,
  createBlueprintFromSelection,
  listBlueprints,
} from "./blueprints";
import { FoldTopologyError } from "./foldCircuitTopology";

beforeEach(() => localStorage.clear());

const floor = {
  id: "CUSTOM",
  name: "Signal deck",
  visible: true,
  locked: false,
  color: "#d6b362",
  z: 175,
};
type Circuit = {
  components: readonly YComponent[];
  wires: readonly YWire[];
  junctions?: readonly YJunction[] | undefined;
};

function crossing(joined: boolean, packed = false) {
  const binding = createCircuitDoc("blueprint-source" as CircuitId, "Crossing");
  setLayers(binding, [floor]);
  setActiveLayerId(binding, floor.id);
  const source = placeComponent(
    binding,
    packed ? "C-BUS8-INPUT" : "C-INPUT",
    { x: 0, y: 0 },
    { label: "Source", layerId: floor.id },
  );
  const direct = placeComponent(
    binding,
    packed ? "C-BUS8-OUTPUT" : "C-OUTPUT",
    { x: 200, y: 0 },
    { label: "Direct", layerId: floor.id },
  );
  const crossed = placeComponent(
    binding,
    packed ? "C-BUS8-OUTPUT" : "C-OUTPUT",
    { x: 100, y: 100 },
    { label: "Crossed", layerId: floor.id },
  );
  const pinY = packed ? 16 : 14;
  const h = addWire(
    binding,
    [
      { x: packed ? 72 : 28, y: pinY },
      { x: 200, y: pinY },
    ],
    {
      start: { componentId: source, pinId: "y", role: "source" },
      end: { componentId: direct, pinId: "a", role: "target" },
      layerId: floor.id,
      label: "Main signal",
      ...(packed ? { bitWidth: 8 } : {}),
    },
  );
  const v = addWire(
    binding,
    [
      { x: 100, y: -60 },
      { x: 100, y: 100 + pinY },
    ],
    {
      end: { componentId: crossed, pinId: "a", role: "target" },
      layerId: floor.id,
      ...(packed ? { bitWidth: 8, busTap: { sourceWidth: 8, offset: 0, width: 8 } } : {}),
    },
  );
  if (joined) addJunction(binding, { x: 100, y: pinY }, [h, v]);
  return { binding, ids: [source, direct, crossed], h };
}

function scalar(circuit: Circuit, input: "0" | "1") {
  const netlist = netlistFromCircuit(circuit.components, circuit.wires);
  const engine = new JsEngine(netlist);
  engine.setInput(circuit.components.find((part) => part.label === "Source")!.id, input);
  engine.settle();
  return Object.fromEntries(
    circuit.components
      .filter((part) => part.typeId === "C-OUTPUT")
      .map((part) => [
        part.label,
        engine.get(netlist.gates.find((gate) => gate.id === part.id)!.output),
      ]),
  );
}

function packed(circuit: Circuit) {
  const built = buildPackedStudioNetlist(
    circuit.components,
    circuit.wires,
    {},
    circuit.junctions ?? [],
  );
  if (!built?.ok) throw new Error("Blueprint bus circuit must compile");
  const engine = new PackedEngineV2(built.build.flat);
  const source = circuit.components.find((part) => part.label === "Source")!;
  engine.setInput(built.build.inputGateByComponent[source.id]!, {
    width: 8,
    bits: ["1", "0", "1", "0", "0", "1", "0", "1"],
  });
  const settled = engine.settle();
  return Object.fromEntries(
    circuit.components
      .filter((part) => part.typeId === "C-BUS8-OUTPUT")
      .map((part) => [
        part.label,
        settled.values[built.build.nodeByComponentPin[`${part.id}.a`]!]!.bits.join(""),
      ]),
  );
}

function host(binding: CircuitBinding, selectedIds: string[] = [], locale: "en" | "pt-BR" = "en") {
  const undo = createUndoStack(binding);
  const status = vi.fn();
  const selection = vi.fn();
  const track = vi.fn();
  const stamp = vi.fn();
  const tool = vi.fn();
  const dispatch = vi.fn((command: BatchEditorCommand) =>
    dispatchUndoableEditorCommand(command, createCollabCommandPorts(binding), undo.undoManager),
  );
  const actions = createStudioBlueprintModuleActions({
    binding: () => binding,
    canMutate: () => true,
    selectedIds: () => selectedIds,
    circuitLibrary: () => ({}),
    blueprints: listBlueprints,
    setBlueprints: () => {},
    setSelectedIds: selection,
    setBlueprintStamp: stamp,
    setTool: tool,
    setStatus: status,
    locale: () => locale,
    track,
    dispatchDocumentCommand: dispatch,
    refresh: () => {},
    runSim: () => {},
  });
  return { actions, undo, status, selection, track, stamp, tool, dispatch };
}

function assertGraph(circuit: Circuit, joined: boolean) {
  expect(circuit.wires).toHaveLength(2);
  expect(circuit.junctions ?? []).toHaveLength(joined ? 1 : 0);
  const ids = new Set(circuit.components.map((part) => part.id));
  for (const wire of circuit.wires) {
    for (const endpoint of [wire.start, wire.end])
      if (endpoint) expect(ids.has(endpoint.componentId)).toBe(true);
    for (const id of wire.junctionIds ?? [])
      expect(circuit.junctions?.find((junction) => junction.id === id)?.wireIds).toContain(wire.id);
  }
  for (const junction of circuit.junctions ?? [])
    for (const id of junction.wireIds)
      expect(circuit.wires.find((wire) => wire.id === id)?.junctionIds).toContain(junction.id);
}

function capture(binding: CircuitBinding, ids: string[]) {
  const snapshot = snapshotCircuit(binding);
  return createBlueprintFromSelection(
    "Crossing",
    snapshot.components,
    snapshot.wires,
    ids,
    {},
    snapshot.junctions,
    { layers: snapshot.layers, activeLayerId: getActiveLayerId(binding) },
  )!;
}

describe("saved blueprint topology", () => {
  it.each([false, true])(
    "preserves a %s joined scalar crossing through live save, stamp, reload, and one undo",
    (joined) => {
      const source = crossing(joined);
      const target = createCircuitDoc("blueprint-target" as CircuitId, "Target");
      const saver = host(source.binding, source.ids);
      const stamper = host(target);
      try {
        const before = snapshotCircuit(source.binding);
        saver.actions.saveBlueprint();
        expect(scalar(before, "1")).toEqual({ Direct: "1", Crossed: joined ? "1" : "X" });
        expect(saver.track).toHaveBeenCalledWith({ type: "blueprint_save", count: 3 });
        const stored = listBlueprints()[0]!;
        expect(saver.stamp).toHaveBeenCalledWith(stored);
        expect(saver.tool).toHaveBeenCalledWith("select");
        expect(stored.wires).toHaveLength(2);
        expect(stored.junctions ?? []).toHaveLength(joined ? 1 : 0);
        expect(stored.layers).toEqual([floor]);
        expect(stored.activeLayerId).toBe(floor.id);
        const empty = snapshotCircuit(target);
        stamper.actions.placeBlueprint(stored, { x: 300, y: 200 });
        const placed = snapshotCircuit(target);
        assertGraph(placed, joined);
        expect(placed.wires.find((wire) => !wire.start)?.end?.pinId).toBe("a");
        expect(placed.wires.every((wire) => wire.layerId === floor.id)).toBe(true);
        expect(listLayers(target)).toContainEqual(floor);
        expect(stamper.selection).toHaveBeenCalledWith(
          placed.components.map((part) => String(part.id)),
        );
        for (const input of ["0", "1"] as const)
          expect(scalar(placed, input)).toEqual(scalar(before, input));
        const sourceIds = new Set(
          [...before.components, ...before.wires, ...before.junctions].map((entry) => entry.id),
        );
        expect(
          [...placed.components, ...placed.wires, ...placed.junctions].every(
            (entry) => !sourceIds.has(entry.id),
          ),
        ).toBe(true);
        const reopened = fromProjectCircuit(toProjectCircuit(placed));
        assertGraph(reopened, joined);
        expect(reopened.layers).toEqual(placed.layers);
        expect(scalar(reopened, "1")).toEqual(scalar(before, "1"));
        expect(stamper.undo.undoManager.undoStack).toHaveLength(1);
        stamper.undo.undo();
        expect(snapshotCircuit(target)).toEqual(empty);
        expect(stamper.undo.canUndo()).toBe(false);
        stamper.undo.redo();
        expect(snapshotCircuit(target)).toEqual(placed);
        expect(snapshotCircuit(source.binding)).toEqual(before);
      } finally {
        saver.undo.destroy();
        stamper.undo.destroy();
        source.binding.doc.destroy();
        target.doc.destroy();
      }
    },
  );

  it.each([false, true])("preserves a %s joined eight-bit crossing and its bus tap", (joined) => {
    const source = crossing(joined, true);
    const target = createCircuitDoc("packed-stamp" as CircuitId, "Packed stamp");
    const stamper = host(target);
    try {
      const before = snapshotCircuit(source.binding);
      capture(source.binding, source.ids);
      expect(packed(before)).toEqual({
        Direct: "10100101",
        Crossed: joined ? "10100101" : "ZZZZZZZZ",
      });
      const stored = listBlueprints()[0]!;
      stamper.actions.placeBlueprint(stored, { x: 300, y: 200 });
      const placed = snapshotCircuit(target);
      assertGraph(placed, joined);
      expect(placed.wires.every((wire) => wire.bitWidth === 8)).toBe(true);
      expect(placed.wires.find((wire) => wire.busTap)?.busTap).toEqual({
        sourceWidth: 8,
        offset: 0,
        width: 8,
      });
      expect(packed(placed)).toEqual(packed(before));
      expect(packed(fromProjectCircuit(toProjectCircuit(placed)))).toEqual(packed(before));
    } finally {
      stamper.undo.destroy();
      source.binding.doc.destroy();
      target.doc.destroy();
    }
  });

  it("gives repeated stamps independent identities even at identical drawing coordinates", () => {
    const source = crossing(true);
    const target = createCircuitDoc("double-stamp" as CircuitId, "Two stamps");
    const stamper = host(target);
    try {
      const blueprint = capture(source.binding, source.ids);
      const first = buildBlueprintPlacement(blueprint, { x: 300, y: 200 });
      const second = buildBlueprintPlacement(blueprint, { x: 300, y: 200 });
      assertGraph(first, true);
      assertGraph(second, true);
      const savedIds = new Set(
        [...blueprint.components, ...blueprint.wires, ...blueprint.junctions!].map(
          (entry) => entry.id,
        ),
      );
      expect(
        [...first.components, ...first.wires, ...first.junctions].every(
          (entry) => !savedIds.has(entry.id),
        ),
      ).toBe(true);
      const firstIds = new Set(
        [...first.components, ...first.wires, ...first.junctions].map((entry) => entry.id),
      );
      expect(
        [...second.components, ...second.wires, ...second.junctions].every(
          (entry) => !firstIds.has(entry.id),
        ),
      ).toBe(true);
      expect(first.wires.map((wire) => wire.points)).toEqual(
        second.wires.map((wire) => wire.points),
      );
      stamper.actions.placeBlueprint(blueprint, { x: 300, y: 200 });
      const firstPlaced = snapshotCircuit(target);
      stamper.actions.placeBlueprint(blueprint, { x: 300, y: 200 });
      const all = snapshotCircuit(target);
      expect(all.components).toHaveLength(6);
      expect(all.wires).toHaveLength(4);
      expect(all.junctions).toHaveLength(2);
      expect(stamper.undo.undoManager.undoStack).toHaveLength(2);
      const netlist = netlistFromCircuit(all.components, all.wires);
      const engine = new JsEngine(netlist);
      const original = new Set(firstPlaced.components.map((part) => part.id));
      for (const part of all.components.filter((part) => part.typeId === "C-INPUT"))
        engine.setInput(part.id, original.has(part.id) ? "1" : "0");
      engine.settle();
      for (const part of all.components.filter((part) => part.typeId === "C-OUTPUT"))
        expect(engine.get(netlist.gates.find((gate) => gate.id === part.id)!.output)).toBe(
          original.has(part.id) ? "1" : "0",
        );
      stamper.undo.undo();
      expect(snapshotCircuit(target)).toEqual(firstPlaced);
    } finally {
      stamper.undo.destroy();
      source.binding.doc.destroy();
      target.doc.destroy();
    }
  });

  it("keeps old geometry-only blueprints usable without saved graph IDs or rotation", () => {
    localStorage.setItem(
      "circuit-studio.blueprints.v1",
      JSON.stringify([
        {
          id: "legacy",
          name: "Legacy wire",
          createdAt: "2026-01-01T00:00:00.000Z",
          components: [
            { typeId: "C-INPUT", x: 0, y: 0, label: "Source" },
            { typeId: "C-OUTPUT", x: 200, y: 0, label: "Direct" },
          ],
          wires: [{ points: [28, 14, 200, 14] }],
        },
      ]),
    );
    const target = createCircuitDoc("legacy-stamp" as CircuitId, "Legacy stamp");
    const stamper = host(target);
    try {
      stamper.actions.placeBlueprint(listBlueprints()[0]!, { x: 300, y: 200 });
      const placed = snapshotCircuit(target);
      expect(placed.components.every((part) => part.rotation === 0)).toBe(true);
      expect(placed.wires).toHaveLength(1);
      expect(scalar(placed, "1")).toEqual({ Direct: "1" });
      expect(scalar(placed, "0")).toEqual({ Direct: "0" });
    } finally {
      stamper.undo.destroy();
      target.doc.destroy();
    }
  });

  it("captures unambiguous legacy terminal pins so new coincident stamps remain independent", () => {
    const source = createCircuitDoc("legacy-capture" as CircuitId, "Legacy source");
    const target = createCircuitDoc("legacy-double-stamp" as CircuitId, "Legacy copies");
    const input = placeComponent(source, "C-INPUT", { x: 0, y: 0 }, { label: "Source" });
    const output = placeComponent(source, "C-OUTPUT", { x: 200, y: 0 }, { label: "Direct" });
    addWire(source, [
      { x: 28, y: 14 },
      { x: 200, y: 14 },
    ]);
    const stamper = host(target);
    try {
      const before = snapshotCircuit(source);
      expect(before.wires[0]!.start).toBeUndefined();
      expect(before.wires[0]!.end).toBeUndefined();
      capture(source, [input, output]);
      const blueprint = listBlueprints()[0]!;
      expect(blueprint.wires[0]!.start?.pinId).toBe("y");
      expect(blueprint.wires[0]!.end?.pinId).toBe("a");
      stamper.actions.placeBlueprint(blueprint, { x: 300, y: 200 });
      const first = snapshotCircuit(target);
      const firstIds = new Set(first.components.map((part) => part.id));
      stamper.actions.placeBlueprint(blueprint, { x: 300, y: 200 });
      const all = snapshotCircuit(target);
      expect(all.components).toHaveLength(4);
      expect(all.wires).toHaveLength(2);
      const netlist = netlistFromCircuit(all.components, all.wires);
      const engine = new JsEngine(netlist);
      for (const part of all.components.filter((part) => part.typeId === "C-INPUT"))
        engine.setInput(part.id, firstIds.has(part.id) ? "0" : "1");
      engine.settle();
      for (const part of all.components.filter((part) => part.typeId === "C-OUTPUT"))
        expect(engine.get(netlist.gates.find((gate) => gate.id === part.id)!.output)).toBe(
          firstIds.has(part.id) ? "0" : "1",
        );
      expect(snapshotCircuit(source)).toEqual(before);
    } finally {
      stamper.undo.destroy();
      source.doc.destroy();
      target.doc.destroy();
    }
  });

  it("rejects ambiguous legacy terminals before changing storage or the source circuit", () => {
    const source = createCircuitDoc("ambiguous-capture" as CircuitId, "Ambiguous source");
    const first = placeComponent(source, "C-INPUT", { x: 0, y: 0 }, { label: "First" });
    const second = placeComponent(source, "C-INPUT", { x: 0, y: 0 }, { label: "Second" });
    const output = placeComponent(source, "C-OUTPUT", { x: 200, y: 0 }, { label: "Output" });
    addWire(source, [
      { x: 28, y: 14 },
      { x: 200, y: 14 },
    ]);
    localStorage.setItem("unrelated-setting", "preserved");
    const before = snapshotCircuit(source);
    try {
      let failure: unknown;
      try {
        capture(source, [first, second, output]);
      } catch (error) {
        failure = error;
      }
      expect(failure).toBeInstanceOf(FoldTopologyError);
      expect(failure).toMatchObject({ reason: "ambiguous-terminal" });
      expect(listBlueprints()).toEqual([]);
      expect(localStorage.length).toBe(1);
      expect(localStorage.getItem("unrelated-setting")).toBe("preserved");
      expect(snapshotCircuit(source)).toEqual(before);
    } finally {
      source.doc.destroy();
    }
  });

  it.each(["en", "pt-BR"] as const)(
    "rejects an outside junction branch before saving and explains recovery in %s",
    (locale) => {
      const source = crossing(false);
      const outside = placeComponent(
        source.binding,
        "C-OUTPUT",
        { x: 100, y: 200 },
        { layerId: floor.id },
      );
      const branch = addWire(
        source.binding,
        [
          { x: 100, y: 14 },
          { x: 100, y: 214 },
        ],
        {
          end: { componentId: outside, pinId: "a", role: "target" },
          layerId: floor.id,
        },
      );
      addJunction(source.binding, { x: 100, y: 14 }, [source.h, branch]);
      const saver = host(source.binding, source.ids, locale);
      try {
        const before = snapshotCircuit(source.binding);
        expect(() => capture(source.binding, source.ids)).toThrow(FoldTopologyError);
        expect(listBlueprints()).toEqual([]);
        saver.actions.saveBlueprint();
        expect(listBlueprints()).toEqual([]);
        expect(saver.track).not.toHaveBeenCalled();
        expect(saver.dispatch).not.toHaveBeenCalled();
        expect(saver.stamp).not.toHaveBeenCalled();
        const message = saver.status.mock.calls.at(-1)![0] as string;
        expect(message).toMatch(
          locale === "en" ? /select every branch/i : /selecione todos os ramos/i,
        );
        expect(message).toMatch(locale === "en" ? /disconnect/i : /desconecte/i);
        expect(snapshotCircuit(source.binding)).toEqual(before);
      } finally {
        saver.undo.destroy();
        source.binding.doc.destroy();
      }
    },
  );
});
