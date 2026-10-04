import { describe, expect, it, vi } from "vitest";
import { createKeyboardHandler, type KeyboardRunnerActions } from "./runner";

function actions(): KeyboardRunnerActions {
  const noop = vi.fn();
  return {
    pauseResume: noop,
    pauseOpen: noop,
    closeSettings: noop,
    closeMenu: noop,
    closeComment: noop,
    clearWorkspace: noop,
    keyboardHelp: noop,
    invertSelection: noop,
    toggleLock: noop,
    groupSelection: noop,
    renameWire: noop,
    addJunction: noop,
    createWire: noop,
    placeLast: noop,
    focusPaletteSearch: noop,
    freezeSimulation: noop,
    beginSpacePan: noop,
    history: noop,
    zOrder: noop,
    cycleLayer: noop,
    copyStyle: noop,
    pasteStyle: noop,
    copySelectionText: noop,
    copySelection: noop,
    cutSelection: noop,
    rotateSelection: noop,
    alignSelection: noop,
    toggleFlow: noop,
    fitSelection: noop,
    toggleGuides: noop,
    toggleMagnet: noop,
    toggleGrid: noop,
    snapSelection: noop,
    flipSelection: noop,
    pasteSelection: noop,
    duplicateSelection: noop,
    selectAll: noop,
    selectSameType: noop,
    replaceSelectionType: noop,
    centerSelection: noop,
    resetZoom: noop,
    cycleSelection: noop,
    deleteSelection: noop,
    editSelection: noop,
    nudgeSelection: noop,
    selectTool: noop,
    testMission: noop,
    openComment: noop,
  };
}

function event(key: string, extra: Partial<KeyboardEvent> = {}) {
  return {
    key,
    code: extra.code ?? key,
    metaKey: extra.metaKey ?? false,
    ctrlKey: extra.ctrlKey ?? false,
    altKey: extra.altKey ?? false,
    shiftKey: extra.shiftKey ?? false,
    repeat: extra.repeat ?? false,
    target: null,
    preventDefault: vi.fn(),
  } as unknown as KeyboardEvent;
}

const state = {
  paused: false,
  settingsOpen: false,
  moreOpen: false,
  commentMode: false,
  hasDraftOrSelection: true,
  selectionCount: 1,
  tool: "select" as const,
};

describe("createKeyboardHandler", () => {
  it("prevents the browser default and routes a resolved intent", () => {
    const ports = actions();
    const handler = createKeyboardHandler({ getState: () => state, actions: ports });
    const stroke = event("Delete");
    handler(stroke);
    expect(stroke.preventDefault).toHaveBeenCalledOnce();
    expect(ports.deleteSelection).toHaveBeenCalledOnce();
  });

  it("keeps paused workspaces blocked without dispatching a mutation", () => {
    const ports = actions();
    const handler = createKeyboardHandler({
      getState: () => ({ ...state, paused: true }),
      actions: ports,
    });
    const blocked = event("w");
    handler(blocked);
    expect(blocked.preventDefault).toHaveBeenCalledOnce();
    expect(ports.selectTool).not.toHaveBeenCalled();
  });

  it("does not steal Enter from a focused contextual action", () => {
    const ports = actions();
    const handler = createKeyboardHandler({ getState: () => state, actions: ports });
    class MockControl {
      isContentEditable = false;
      closest() {
        return this;
      }
    }
    vi.stubGlobal("HTMLElement", MockControl);
    const button = new MockControl();
    const stroke = event("Enter");
    Object.defineProperty(stroke, "target", { value: button });
    handler(stroke);
    expect(stroke.preventDefault).not.toHaveBeenCalled();
    expect(ports.editSelection).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it.each(["defaultPrevented", "isComposing"] as const)(
    "does not mutate circuits during %s events",
    (property) => {
      const ports = actions();
      const handler = createKeyboardHandler({ getState: () => state, actions: ports });
      const stroke = event("Delete");
      Object.defineProperty(stroke, property, { value: true });
      handler(stroke);
      expect(ports.deleteSelection).not.toHaveBeenCalled();
      expect(stroke.preventDefault).not.toHaveBeenCalled();
    },
  );
});
