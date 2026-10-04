import { describe, expect, it, vi } from "vitest";
import {
  addJunction, addWire, createCircuitDoc, createUndoStack, listComponents, listGroups,
  listJunctions, listLayers, listWires, placeComponent, setComponentFields, snapshotCircuit,
  type CircuitBinding,
} from "@signal-foundry/collab";
import { PackedEngineV2 } from "@signal-foundry/simulator-js";
import { createEmptyProject } from "@signal-foundry/project-model";
import { componentSize, componentWorldPins } from "./document/componentGeometry";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import { dispatchUndoableEditorCommand, type AtomicEditorCommand } from "./document/commands";
import { createSelectionClipboard, type SelectionClipboard } from "./selection/clipboard";
import { createStudioLeftoverSelectionActions, type StudioLeftoverSelectionPorts } from "./studioLeftoverSelectionActions";
import { createStudioSelectionActions } from "./studioSelectionActions";
import { parseCircuitFile } from "./studioCircuitExport";
import { preparePortableCircuitImport } from "./portableCircuitModules";
import { buildPackedStudioNetlist } from "./simulation/packedStudioNetlist";
import { packedInputValueFor } from "./inspectorPropertiesModel";

function editor(binding: CircuitBinding, selected: string[], canMutate = true) {
  let clipboard: SelectionClipboard | null = null;
  let selectedWires: string[] = ["stale-wire-selection"];
  let selectedGroup: string | null = "stale-group-selection";
  let cascade = 0;
  const history = createUndoStack(binding);
  const commandPorts = createCollabCommandPorts(binding);
  const dispatch = (commands: readonly AtomicEditorCommand[]) => dispatchUndoableEditorCommand(
    { type: "batch", commands }, commandPorts, history.undoManager);
  const pins = () => listComponents(binding).map((part) => ({
    id: part.id, pins: componentWorldPins(part, {}),
  }));
  const ports: StudioLeftoverSelectionPorts = {
    locale: () => "en", binding: () => binding, canMutate: () => canMutate, grid: 8,
    selectedIds: () => selected, setSelectedIds: (ids) => { selected = ids; },
    selectedWireIds: () => selectedWires, setSelectedWireIds: (ids) => { selectedWires = ids; },
    selectedGroupId: () => selectedGroup, setSelectedGroupId: (id) => { selectedGroup = id; },
    setStatus: vi.fn(), components: () => listComponents(binding), lastPlaceType: () => null,
    getComponentDef: () => undefined, dispatchBatch: dispatch,
    dispatchGestureBatch: (command) => dispatch(command.commands),
    dispatchClear: (command) => dispatch(command.commands), refresh: vi.fn(),
    styleClipboard: () => null, setStyleClipboard: vi.fn(),
    listWires: () => listWires(binding), listJunctions: () => listJunctions(binding),
    pinPointsFor: (id) => pins().find((owner) => owner.id === id)?.pins ?? [],
    clipboardForSelection: (ids = selected) => createSelectionClipboard(
      listComponents(binding).filter((part) => ids.includes(part.id)), listWires(binding),
      pins(), 1, listJunctions(binding)),
    setSelectionClipboard: (value) => { clipboard = value; }, selectionClipboard: () => clipboard,
    dupCascade: () => cascade, setDupCascade: (value) => { cascade = value; },
    copySelection: vi.fn(), flipSelection: vi.fn(), lastPointer: () => null,
    canvasCenter: () => ({ x: 300, y: 300 }), componentSize,
    groups: () => listGroups(binding), ungroup: vi.fn(), selectionPinOwners: pins,
    junctions: () => listJunctions(binding), cursorWorld: () => null,
    hitTestAll: () => [], hitTest: () => null, hitTestWire: () => null,
    setCursorWorld: vi.fn(), setLastPointerWorld: vi.fn(), setSelectionMenu: vi.fn(),
    clientToWorld: () => null, viewport: () => ({ width: 1440, height: 900 }),
  };
  return { ports, history, actions: createStudioLeftoverSelectionActions(ports) };
}

function branch() {
  const binding = createCircuitDoc("selection-branch");
  const source = placeComponent(binding, "C-BUS8-INPUT", { x: 0, y: 0 }, {
    inputValue: "10101010", groupId: "g_original",
  });
  const target = placeComponent(binding, "C-BUS8-OUTPUT", { x: 180, y: 0 }, {
    groupId: "g_original",
  });
  const external = placeComponent(binding, "C-BUS8-OUTPUT", { x: 180, y: 100 }, { locked: true });
  const parts = listComponents(binding);
  const join = { x: 100, y: componentWorldPins(parts[0]!, {})[0]!.y };
  const wires = [source, target, external].map((id, index) => {
    const pin = componentWorldPins(parts.find((part) => part.id === id)!, {})[0]!;
    return addWire(binding, index === 0 ? [pin, join] : [join, { x: join.x, y: pin.y }, pin], {
      bitWidth: 8,
      ...(index === 0 ? { start: { componentId: id, pinId: pin.id, role: "source" as const } }
        : { end: { componentId: id, pinId: pin.id, role: "target" as const } }),
    });
  });
  const junction = addJunction(binding, join, wires);
  return { binding, source, target, external, wires, junction };
}

describe("professional selection workflows", () => {
  it("duplicates successive selections by a consistent offset and preserves editable memory/group data", () => {
    const binding = createCircuitDoc("duplicate-memory");
    const source = placeComponent(binding, "C-BUS8-INPUT", { x: 0, y: 0 }, {
      inputValue: "10101010", groupId: "g_original",
    });
    const memory = placeComponent(binding, "C-ROM4", { x: 100, y: 0 }, {
      code: "1010", label: "Boot", groupId: "g_original",
    });
    const session = editor(binding, [source, memory]);
    const first = session.actions.duplicateSelection();
    const second = session.actions.duplicateSelection();
    const copiedSource = listComponents(binding).find((part) => part.id === second[0])!;
    const copiedMemory = listComponents(binding).find((part) => part.id === second[1])!;
    expect(copiedSource).toMatchObject({ x: 32, y: 32, inputValue: "10101010" });
    expect(copiedMemory).toMatchObject({ x: 132, y: 32, code: "1010", label: "Boot" });
    const groups = listGroups(binding);
    expect(groups).toHaveLength(3);
    expect(new Set(groups.map((group) => group.id)).size).toBe(3);
    expect(groups.find((group) => group.id === copiedSource.groupId)?.memberIds).toEqual(second);
    expect(session.ports.selectedWireIds()).toEqual([]);
    expect(session.ports.selectedGroupId()).toBeNull();
    expect(session.history.undoManager.undoStack).toHaveLength(2);
    session.history.undo();
    expect(listComponents(binding).map((part) => part.id)).toEqual([source, memory, ...first]);
    expect(listGroups(binding)).toHaveLength(2);
    session.history.redo();
    expect(listGroups(binding)).toHaveLength(3);
    session.history.destroy();
    binding.doc.destroy();
  });

  it("cuts exactly the copied branch, preserves locked/external copper and pastes a working independent net", () => {
    const fixture = branch();
    const { binding, source, target, external, wires, junction } = fixture;
    listLayers(binding);
    const before = snapshotCircuit(binding);
    const session = editor(binding, [source, target, external]);
    session.actions.cutSelection();
    expect(listComponents(binding).map((part) => part.id)).toEqual([external]);
    expect(listWires(binding).map((wire) => wire.id)).toEqual([wires[2]]);
    expect(listJunctions(binding)).toMatchObject([{ id: junction, wireIds: [wires[2]] }]);
    expect(() => parseCircuitFile(JSON.stringify(snapshotCircuit(binding)))).not.toThrow();
    expect(session.ports.selectionClipboard()?.comps).toHaveLength(2);
    expect(session.ports.selectionClipboard()?.wires).toHaveLength(2);
    expect(session.history.undoManager.undoStack).toHaveLength(1);
    session.history.undo();
    expect(snapshotCircuit(binding)).toEqual(before);
    session.history.redo();
    session.actions.pasteSelection();
    const created = session.ports.selectedIds();
    const build = buildPackedStudioNetlist(listComponents(binding), listWires(binding), {}, listJunctions(binding));
    expect(build.ok).toBe(true);
    if (!build.ok) throw new Error(build.detail);
    const engine = new PackedEngineV2(build.build.flat);
    for (const part of listComponents(binding)) {
      const gate = build.build.inputGateByComponent[part.id];
      if (gate) engine.setInput(gate, packedInputValueFor(part));
    }
    const result = engine.settle();
    expect(result.values[build.build.nodeByComponentPin[`${created[1]}.a`]!]!.bits.join("")).toBe("10101010");
    expect(listComponents(binding).find((part) => part.id === created[0])?.groupId).not.toBe("g_original");
    expect(() => parseCircuitFile(JSON.stringify(snapshotCircuit(binding)))).not.toThrow();
    session.history.destroy();
    binding.doc.destroy();
  });

  it("keeps kept external endpoint references valid when their selected source is cut", () => {
    const fixture = branch();
    const session = editor(fixture.binding, [fixture.source]);
    session.actions.cutSelection();
    expect(listWires(fixture.binding).find((wire) => wire.id === fixture.wires[0])?.start).toBeUndefined();
    expect(listWires(fixture.binding)).toHaveLength(3);
    expect(() => parseCircuitFile(JSON.stringify(snapshotCircuit(fixture.binding)))).not.toThrow();
    session.history.undo();
    expect(listWires(fixture.binding).find((wire) => wire.id === fixture.wires[0])?.start?.componentId).toBe(fixture.source);
    session.history.destroy();
    fixture.binding.doc.destroy();
  });

  it("makes mirrored duplication one undo operation and readonly actions leave both board and selection intact", () => {
    const binding = createCircuitDoc("mirror-permissions");
    const gate = placeComponent(binding, "C-NOT", { x: 0, y: 0 });
    const active = editor(binding, [gate]);
    active.actions.mirrorDuplicate("h");
    expect(listComponents(binding)).toHaveLength(2);
    expect(listComponents(binding)[1]?.rotation).toBe(180);
    expect(active.history.undoManager.undoStack).toHaveLength(1);
    active.history.undo();
    expect(listComponents(binding)).toHaveLength(1);
    const readonly = editor(binding, [gate], false);
    listLayers(binding);
    const before = snapshotCircuit(binding);
    readonly.actions.duplicateSelection(); readonly.actions.cutSelection();
    readonly.actions.pasteSelection(); readonly.actions.deleteSelection();
    readonly.actions.alignSelection("left"); readonly.actions.distributeSelection("h");
    readonly.actions.mirrorDuplicate();
    expect(snapshotCircuit(binding)).toEqual(before);
    expect(readonly.ports.selectedIds()).toEqual([gate]);
    expect(readonly.ports.selectionClipboard()).toBeNull();
    expect(readonly.history.undoManager.undoStack).toEqual([]);
    active.history.destroy(); readonly.history.destroy(); binding.doc.destroy();
  });

  it("imports grouped memory and inputs with per-sheet group identity and fresh repeat-import IDs", () => {
    const binding = createCircuitDoc("import-group");
    placeComponent(binding, "C-RAM8", { x: 0, y: 0 }, { code: "10000001", groupId: "g_saved" });
    placeComponent(binding, "C-BUS8-INPUT", { x: 100, y: 0 }, { inputValue: "01010101", groupId: "g_saved" });
    const parsed = parseCircuitFile(JSON.stringify(snapshotCircuit(binding)));
    const project = createEmptyProject({ name: "Remix" });
    const a = preparePortableCircuitImport(parsed, project).snapshot;
    const b = preparePortableCircuitImport(parsed, project).snapshot;
    expect(a.components[0]?.groupId).not.toBe("g_saved");
    expect(a.components[0]?.groupId).toBe(a.components[1]?.groupId);
    expect(a.components[0]?.groupId).not.toBe(b.components[0]?.groupId);
    expect(a.components).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: "10000001" }), expect.objectContaining({ inputValue: "01010101" }),
    ]));
    binding.doc.destroy();
  });

  it("creates usable groups and preserves visual order, locks and undo during reordering", () => {
    const binding = createCircuitDoc("arrange-commands");
    const a = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const b = placeComponent(binding, "C-AND", { x: 100, y: 0 });
    const other = placeComponent(binding, "C-OUTPUT", { x: 200, y: 0 });
    const locked = placeComponent(binding, "C-NOT", { x: 300, y: 0 }, { locked: true });
    [a, b, other, locked].forEach((id, index) => setComponentFields(binding, id, { zIndex: index }));
    const session = editor(binding, [b, a, locked]);
    const actions = createStudioSelectionActions({
      ...session.ports, binding: () => binding, groupsCount: () => listGroups(binding).length,
      trackGroup: vi.fn(), setWireNameEditor: vi.fn(), activeElement: () => null,
    });
    actions.groupSelection();
    expect(listGroups(binding)).toMatchObject([{ memberIds: [a, b] }]);
    expect(listComponents(binding).find((part) => part.id === locked)?.groupId).toBeUndefined();
    actions.cycleZOrder(1);
    const parts = listComponents(binding);
    expect(parts.find((part) => part.id === a)?.zIndex).toBe(4);
    expect(parts.find((part) => part.id === b)?.zIndex).toBe(5);
    expect(parts.find((part) => part.id === locked)?.zIndex).toBe(3);
    expect(session.history.undoManager.undoStack).toHaveLength(2);
    session.history.undo();
    expect(listComponents(binding).find((part) => part.id === a)?.zIndex).toBe(0);
    expect(listGroups(binding)).toHaveLength(1);
    session.history.undo();
    expect(listGroups(binding)).toEqual([]);
    session.history.destroy(); binding.doc.destroy();
  });
});
