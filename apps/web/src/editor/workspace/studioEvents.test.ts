import { describe, expect, it, vi } from "vitest";
import { createStudioEventHandlers, type StudioEventActions } from "./studioEvents";

function actions(overrides: Partial<StudioEventActions> = {}): StudioEventActions {
  return {
    resize: vi.fn(),
    setTool: vi.fn(),
    runSimulation: vi.fn(),
    openImport: vi.fn(),
    exportVhdl: vi.fn(),
    exportVerilog: vi.fn(),
    setOnline: vi.fn(),
    handleOffline: vi.fn(),
    handleOnline: vi.fn(),
    syncSettingsRole: vi.fn(),
    showAchievements: vi.fn(),
    openAgent: vi.fn(),
    openDebug: vi.fn(),
    openShare: vi.fn(),
    openParts: vi.fn(),
    openInspector: vi.fn(),
    frameSelection: vi.fn(),
    toggleGrid: vi.fn(),
    openLayers: vi.fn(),
    selectedComponent: vi.fn(() => null),
    toggleSelectedInput: vi.fn(),
    stepClock: vi.fn(),
    openEditProperties: vi.fn(),
    role: vi.fn(() => "owner"),
    makeChip: vi.fn(),
    enterModule: vi.fn(),
    moduleDepth: vi.fn(() => 0),
    exitModule: vi.fn(),
    openSupport: vi.fn(),
    status: vi.fn(),
    ...overrides,
  };
}

describe("createStudioEventHandlers", () => {
  it("guards selected-component commands and routes valid actions", () => {
    const state = actions();
    const handlers = createStudioEventHandlers(state);
    handlers["circuit-studio:edit-properties"](new Event("circuit-studio:edit-properties"));
    handlers["circuit-studio:toggle-selected-input"](
      new Event("circuit-studio:toggle-selected-input"),
    );
    expect(state.status).toHaveBeenCalledTimes(2);

    const component = { id: "input-1", typeId: "C-INPUT" };
    const valid = actions({ selectedComponent: () => component });
    const validHandlers = createStudioEventHandlers(valid);
    validHandlers["circuit-studio:edit-properties"](new Event("edit"));
    validHandlers["circuit-studio:toggle-selected-input"](new Event("toggle"));
    expect(valid.openEditProperties).toHaveBeenCalledOnce();
    expect(valid.toggleSelectedInput).toHaveBeenCalledWith("input-1");
  });

  it("keeps role and hierarchy guards explicit", () => {
    const viewer = actions({ role: () => "viewer" });
    const viewerHandlers = createStudioEventHandlers(viewer);
    viewerHandlers["circuit-studio:make-chip"](new Event("make"));
    expect(viewer.status).toHaveBeenCalledWith("viewerStatus");
    expect(viewer.makeChip).not.toHaveBeenCalled();

    const module = { id: "module-1", typeId: "C-SUBCIRCUIT", refCircuitId: "child" };
    const navigable = actions({ selectedComponent: () => module, moduleDepth: () => 1 });
    const navigableHandlers = createStudioEventHandlers(navigable);
    navigableHandlers["circuit-studio:enter-module"](new Event("enter"));
    navigableHandlers["circuit-studio:exit-module"](new Event("exit"));
    expect(navigable.enterModule).toHaveBeenCalledWith(module);
    expect(navigable.exitModule).toHaveBeenCalledOnce();
  });

  it("normalizes support events and preserves connectivity lifecycle", () => {
    const state = actions();
    const handlers = createStudioEventHandlers(state);
    handlers["cs:open-support"](
      new CustomEvent("cs:open-support", { detail: { topic: "hierarchy" } }),
    );
    handlers.offline(new Event("offline"));
    handlers.online(new Event("online"));
    expect(state.openSupport).toHaveBeenCalledWith("hierarchy");
    expect(state.setOnline).toHaveBeenNthCalledWith(1, false);
    expect(state.setOnline).toHaveBeenNthCalledWith(2, true);
    expect(state.handleOffline).toHaveBeenCalledOnce();
    expect(state.handleOnline).toHaveBeenCalledOnce();
  });
});
