import { createCircuitDoc, placeComponent } from "@signal-foundry/collab";
import { createCircuitId, createPackedLogicValue, type ComponentId } from "@signal-foundry/core";
import { describe, expect, it, vi } from "vitest";
import {
  createStudioRefreshController,
  type StudioRefreshPorts,
  type StudioSceneRefreshPorts,
} from "./studioRefresh";

function scenePorts(overrides: Partial<StudioSceneRefreshPorts> = {}): StudioSceneRefreshPorts {
  const component = {
    id: "c1" as ComponentId,
    typeId: "C-AND",
    x: 20,
    y: 20,
    rotation: 0,
    label: "AND",
  };
  const geometry = {
    width: 40,
    height: 28,
    pins: [
      { id: "a", direction: "in" as const },
      { id: "out", direction: "out" as const },
    ],
  };
  return {
    camera: () => ({ x: 0, y: 0, zoom: 1 }),
    pinMap: () => ({ "c1.out": "n1" }),
    viewport: () => ({ width: 800, height: 600 }),
    selectedIds: () => [],
    selectedWireIds: () => [],
    selectedGroupId: () => null,
    hoverId: () => null,
    drag: () => null,
    packedSimValues: () => ({}),
    simValues: () => ({ n1: "1" }),
    inputDrives: () => ({}),
    blueprintMode: () => false,
    activeMissionScaffold: () => undefined,
    missionCheck: () => null,
    circuitLayers: () => [{ id: "L0", visible: true }],
    activeLayerId: () => "L0",
    ghostOtherLayers: () => true,
    showGrid: () => true,
    showLabels: () => true,
    showPinNames: () => false,
    showValues: () => true,
    animateFlow: () => false,
    highlightPorts: () => false,
    tool: () => "select",
    placeType: () => "C-AND",
    cursorWorld: () => ({ x: 0, y: 0 }),
    wireDraft: () => null,
    wirePreviewPoints: () => null,
    wireConnectionPreview: () => null,
    wireFlash: () => null,
    wireOriginActive: () => false,
    magnetEnabled: () => true,
    magnet: () => null,
    guidesEnabled: () => true,
    guides: () => [],
    timedSimulation: () => false,
    wireFlow: () => ({}),
    simulationTimePs: () => 0,
    proposalComponents: () => [],
    scopeHistory: new Map(),
    getComponentSize: () => ({ w: 40, h: 28 }),
    getComponentGeometry: () => geometry,
    getWorldPins: () => [
      { id: "a", dir: "in" as const, width: 1, x: 20, y: 34 },
      { id: "out", dir: "out" as const, width: 1, x: 60, y: 34 },
    ],
    getNearestPin: () => null,
    getPackedInputValue: () => createPackedLogicValue(["0"]),
    getComponentLabel: () => component.label,
    getProposalLabel: (_typeId, label) => label ?? "proposal",
    getPlaceLabel: (typeId) => typeId.replace(/^C-/, ""),
    getWirePreviewRadius: () => 26,
    snapPoint: (point) => point,
    orthogonalize: (start, end) => [start, end],
    ...overrides,
  };
}

function refreshPorts(overrides: Partial<StudioRefreshPorts> = {}): StudioRefreshPorts {
  const binding = createCircuitDoc(createCircuitId());
  placeComponent(binding, "C-AND", { x: 20, y: 20 }, { label: "AND" });
  const setScene = vi.fn();
  const renderer = {
    getCamera: () => ({ x: 0, y: 0, zoom: 1 }),
    setScene,
  };
  const scene = scenePorts();
  return {
    binding: () => binding,
    renderer: () => renderer as never,
    documentRevision: () => 4,
    lastRefreshedDocumentRevision: () => -1,
    setLastRefreshedDocumentRevision: vi.fn(),
    syncLayersFromDoc: vi.fn(),
    cachedComponents: () => [],
    cachedWires: () => [],
    cachedJunctions: () => [],
    cachedGroups: () => [],
    applyDocumentSnapshot: vi.fn(),
    scheduleAutoCheckpoint: vi.fn(),
    setThreads: vi.fn(),
    syncPresence: vi.fn(),
    scene,
    setMagnet: vi.fn(),
    updateContextToolbar: vi.fn(),
    setZoomLabel: vi.fn(),
    formatZoom: (zoom) => `${Math.round(zoom * 100)}%`,
    refreshUndoFlags: vi.fn(),
    commitProfile: vi.fn(),
    reportError: vi.fn(),
    ...overrides,
  };
}

describe("studio refresh controller", () => {
  it("reads the changed document once and commits a retained scene", () => {
    const ports = refreshPorts();
    const controller = createStudioRefreshController(ports);

    controller.refresh();

    expect(ports.syncLayersFromDoc).toHaveBeenCalledOnce();
    expect(ports.applyDocumentSnapshot).toHaveBeenCalledWith(
      expect.objectContaining({
        components: expect.arrayContaining([expect.objectContaining({ typeId: "C-AND" })]),
      }),
    );
    expect(ports.scheduleAutoCheckpoint).toHaveBeenCalledOnce();
    expect(ports.setThreads).toHaveBeenCalledOnce();
    expect(ports.syncPresence).toHaveBeenCalledOnce();
    expect(ports.setLastRefreshedDocumentRevision).toHaveBeenCalledWith(4);
    expect(ports.refreshUndoFlags).toHaveBeenCalledOnce();
    expect(ports.commitProfile).toHaveBeenCalledWith(
      expect.objectContaining({ sceneComponents: 1 }),
    );
    expect(
      (ports.renderer!() as never as { setScene: ReturnType<typeof vi.fn> }).setScene,
    ).toHaveBeenCalledOnce();
  });

  it("uses cached topology without re-reading or applying document state", () => {
    const ports = refreshPorts({
      lastRefreshedDocumentRevision: () => 4,
      cachedComponents: () => [],
    });
    const controller = createStudioRefreshController(ports);

    controller.refresh();

    expect(ports.syncLayersFromDoc).not.toHaveBeenCalled();
    expect(ports.applyDocumentSnapshot).not.toHaveBeenCalled();
    expect(ports.syncPresence).toHaveBeenCalledOnce();
    expect(ports.commitProfile).toHaveBeenCalledOnce();
  });

  it("does not rewrite an unchanged magnetic target during scene refresh", () => {
    const target = { x: 60, y: 34 };
    const ports = refreshPorts({
      scene: scenePorts({
        cursorWorld: () => target,
        wireOriginActive: () => true,
        wireDraft: () => [{ x: 20, y: 34 }],
        getNearestPin: () => ({
          compId: "c1",
          pinId: "out",
          dir: "out",
          width: 1,
          ...target,
        }),
        magnet: () => target,
      }),
    });

    createStudioRefreshController(ports).refresh();

    expect(ports.setMagnet).not.toHaveBeenCalled();
  });

  it("reports renderer failures without escaping the refresh loop", () => {
    const ports = refreshPorts({
      renderer: () =>
        ({
          getCamera: () => ({ x: 0, y: 0, zoom: 1 }),
          setScene: () => {
            throw new Error("canvas gone");
          },
        }) as never,
    });
    const controller = createStudioRefreshController(ports);

    expect(() => controller.refresh()).not.toThrow();
    expect(ports.reportError).toHaveBeenCalledWith(
      expect.objectContaining({ message: "canvas gone" }),
    );
  });
});
