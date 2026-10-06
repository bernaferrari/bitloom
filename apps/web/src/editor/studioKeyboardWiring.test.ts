import { describe, expect, it, vi } from "vitest";
import { studioKeyboardWiring } from "./studioKeyboardWiring";
import { addWire, createCircuitDoc, listJunctions } from "@signal-foundry/collab";
import { createStudioKeyboardOwner } from "./studioKeyboardOwner";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import { dispatchEditorCommand, type EditorCommand } from "./document/commands";

function makeBag(overrides: Record<string, unknown> = {}) {
  return {
    localeId: () => "en",
    commentMode: () => false,
    wireDraft: () => null,
    magnet: () => null,
    blueprintStamp: () => null,
    drag: () => null,
    selectedIds: () => ["c1"],
    selectedWireIds: () => [],
    selectedGroupId: () => null,
    tool: () => "select",
    armedFoundryMod: () => null,
    setSettingsOpen: vi.fn(),
    setStatus: vi.fn(),
    setWireDraft: vi.fn(),
    setWirePreviewPts: vi.fn(),
    setMagnet: vi.fn(),
    setWireActive: vi.fn(),
    clearWireOriginAndGesture: vi.fn(),
    setTool: vi.fn(),
    setDrag: vi.fn(),
    setSelectedIds: vi.fn(),
    setSelectedWireIds: vi.fn(),
    setSettingsSupportOpen: vi.fn(),
    lastPlaceType: () => "C-AND",
    choosePlaceType: vi.fn(),
    circuitLayers: () => [{ id: "l1" }],
    activeLayerId: () => "l1",
    copySelection: vi.fn(),
    flipSelection: vi.fn(),
    duplicateSelection: vi.fn(),
    setShowGrid: vi.fn(),
    fitSelection: vi.fn(),
    components: () => [{ id: "c1" }],
    refresh: vi.fn(),
    dispatchDocumentCommand: vi.fn(),
    canvasEl: () => ({ focus: vi.fn() }) as unknown as HTMLCanvasElement,
    getBinding: () => null,
    runCoachMissionCheck: vi.fn(),
    setLeftPanel: vi.fn(),
    ...overrides,
  };
}

function makeLate(overrides: Record<string, unknown> = {}) {
  return {
    paused: () => true,
    settingsOpen: () => false,
    moreOpen: () => false,
    wireActive: () => false,
    setPausedStudio: vi.fn(),
    setQuitConfirm: vi.fn(),
    setMoreOpen: vi.fn(),
    setBlueprintStamp: vi.fn(),
    setSelectedGroupId: vi.fn(),
    clearArmedFoundry: vi.fn(),
    setKeyboardTip: vi.fn(),
    setSpaceDown: vi.fn(),
    selectLayer: vi.fn(),
    setFlowAnim: vi.fn(),
    setGuidesEnabled: vi.fn(),
    setMagnetEnabled: vi.fn(),
    createWire: vi.fn(),
    freezeSimulation: vi.fn(),
    history: vi.fn(),
    centerSelection: vi.fn(),
    resetZoom: vi.fn(),
    selection: {
      invertSelection: vi.fn(),
      toggleLockSelection: vi.fn(),
      groupSelection: vi.fn(),
      ungroupSelection: vi.fn(),
      renameSelectedWire: vi.fn(),
      copySelectionText: vi.fn(),
      snapSelectionToGrid: vi.fn(),
      rotateSelection: vi.fn(),
      selectAllWires: vi.fn(),
      selectAllComponents: vi.fn(),
    },
    leftover: {
      copyComponentStyle: vi.fn(),
      pasteComponentStyle: vi.fn(),
      replaceSelectionType: vi.fn(),
      selectSameType: vi.fn(),
      deleteSelection: vi.fn(),
      mirrorDuplicate: vi.fn(),
      cutSelection: vi.fn(),
      pasteSelection: vi.fn(),
      alignSelection: vi.fn(),
      cycleSelectionAtCursor: vi.fn(),
    },
    ...overrides,
  };
}

describe("studioKeyboardWiring", () => {
  it("maps bag and late deps onto the keyboard owner ports", () => {
    const bag = makeBag();
    const late = makeLate();
    const ports = studioKeyboardWiring(bag as never, late as never);

    expect(ports.grid).toBe(10);
    expect(ports.locale()).toBe("en");
    expect(ports.paused()).toBe(true);
    expect(ports.lastPlaceType()).toBe("C-AND");
    expect(ports.listWires()).toEqual([]);
    expect(ports.binding()).toBeUndefined();
    expect(ports.focusCanvas).toBeTypeOf("function");
  });

  it("routes document commands through the bag dispatcher", () => {
    const bag = makeBag();
    const ports = studioKeyboardWiring(bag as never, makeLate() as never);

    ports.dispatchJunction({ x: 10, y: 20 }, "w1");
    expect(bag.dispatchDocumentCommand).toHaveBeenCalledWith({
      type: "junction.add",
      position: { x: 10, y: 20 },
      wireIds: ["w1"],
    });

    ports.dispatchNudge([{ type: "component.move", id: "c1", position: { x: 0, y: 0 } } as never]);
    expect(bag.dispatchDocumentCommand).toHaveBeenCalledWith({
      type: "batch",
      commands: [{ type: "component.move", id: "c1", position: { x: 0, y: 0 } }],
    });
  });

  it("routes selection actions and late setters by name", () => {
    const late = makeLate();
    const ports = studioKeyboardWiring(makeBag() as never, late as never);

    expect(ports.groupSelection).toBe(late.selection.groupSelection);
    expect(ports.renameWire).toBe(late.selection.renameSelectedWire);
    expect(ports.cycleSelection).toBe(late.leftover.cycleSelectionAtCursor);
    expect(ports.deleteSelection).toBe(late.leftover.deleteSelection);
    expect(ports.copyStyle).toBe(late.leftover.copyComponentStyle);

    ports.beginSpacePan();
    expect(late.setSpaceDown).toHaveBeenCalledWith(true);
    ports.testMission();
    expect(ports.testMission).toBeTypeOf("function");
  });

  it("exposes the active binding id when the bag has one", () => {
    const bag = makeBag({ getBinding: () => ({ circuitId: "circuit-7" }) });
    const ports = studioKeyboardWiring(bag as never, makeLate() as never);
    expect(ports.binding()).toEqual({ id: "circuit-7" });
  });

  it("J joins and separates two selected wires instead of adding a midpoint dot", () => {
    const binding = createCircuitDoc("keyboard-crossing");
    const h = addWire(binding, [
      { x: 0, y: 40 },
      { x: 120, y: 40 },
    ]);
    const v = addWire(binding, [
      { x: 60, y: 0 },
      { x: 60, y: 80 },
    ]);
    let canMutate = true;
    const dispatch = vi.fn((command: EditorCommand) =>
      dispatchEditorCommand(command, createCollabCommandPorts(binding)),
    );
    const bag = makeBag({
      getBinding: () => binding,
      getCollaborationController: () => ({ canMutate: () => canMutate }),
      hydrationState: () => "ready",
      selectedIds: () => [],
      selectedWireIds: () => [h, v],
      circuitLayers: () => [{ id: "L0", visible: true }],
      dispatchDocumentCommand: dispatch,
    });
    const handler = createStudioKeyboardOwner(
      studioKeyboardWiring(bag as never, makeLate({ paused: () => false }) as never),
    );
    const press = () =>
      handler({
        key: "j",
        code: "KeyJ",
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        shiftKey: false,
        repeat: false,
        target: null,
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent);
    try {
      press();
      expect(listJunctions(binding)).toHaveLength(1);
      expect(listJunctions(binding)[0]).toMatchObject({ x: 60, y: 40, wireIds: [h, v] });
      press();
      expect(listJunctions(binding)).toHaveLength(0);
      canMutate = false;
      press();
      expect(dispatch).toHaveBeenCalledTimes(2);
      expect(listJunctions(binding)).toHaveLength(0);
      expect(bag.setStatus).toHaveBeenLastCalledWith(
        "Editing access is required to change this crossing.",
      );
    } finally {
      binding.doc.destroy();
    }
  });
});
