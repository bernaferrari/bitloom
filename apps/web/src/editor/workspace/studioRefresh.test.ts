import { createCircuitDoc, listComponents, listGroups, placeComponent, setComponentFields, snapshotCircuit } from "@signal-foundry/collab";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { createCircuitId, createPackedLogicValue, type ComponentId, type WireId } from "@signal-foundry/core";
import { buildSpatialGeometry } from "@signal-foundry/renderer/spatial";
import { describe, expect, it, vi } from "vitest";
import {
  createStudioRefreshController,
  type StudioRefreshPorts,
  type StudioSceneRefreshPorts,
} from "./studioRefresh";
import { componentSize } from "../document/componentGeometry";
import { spatialWorkspaceScene } from "../spatialWorkspaceScene";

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
  it("projects all cached parts and wires at scale while 2D remains culled and hidden floors remain hidden", () => {
    const components: YComponent[] = Array.from({ length: 1_000 }, (_, index) => ({
      id: `part${index}` as ComponentId, typeId: "C-AND", label: `Part${index}`, rotation: 0,
      x: index === 0 ? 20 : 100_000 + index * 64, y: 20,
      layerId: index === 1 ? "L1" : index === 2 ? "L2" : "L0",
    }));
    const wires: YWire[] = [{ id: "near" as WireId, points: [20, 34, 60, 34] },
      { id: "far" as WireId, points: [100_000, 34, 100_064, 34] }];
    const layers = [
      { id: "L0", name: "Logic", z: 0, visible: true, locked: false },
      { id: "L1", name: "Upper", z: 1, visible: true, locked: false },
      { id: "L2", name: "Hidden", z: 2, visible: false, locked: false },
    ];
    const ports = refreshPorts({ lastRefreshedDocumentRevision: () => 4,
      cachedComponents: () => components, cachedWires: () => wires,
      scene: scenePorts({ circuitLayers: () => layers, ghostOtherLayers: () => false,
        selectedIds: () => ["part1"], pinMap: () => ({ "part1.out": "n1" }),
        getComponentLabel: (part) => part.label,
        getWorldPins: (part) => [{ id: "out", dir: "out", width: 1, x: part.x + 40, y: part.y + 14 }],
      }),
    });
    const controller = createStudioRefreshController(ports);
    controller.refresh();
    const setScene = vi.mocked(ports.renderer()!.setScene);
    const flat = setScene.mock.calls.at(-1)![0];
    expect(flat.components).toHaveLength(1); expect(flat.wires).toHaveLength(1);
    const complete = controller.projectionScene()!;
    expect(complete.components).toHaveLength(1_000); expect(complete.wires).toHaveLength(2);
    expect(complete.components.find((part) => part.id === "part1")).toMatchObject({ selected: true, value: "1" });
    const geometry = buildSpatialGeometry(spatialWorkspaceScene(complete, wires, layers, "L0", null));
    expect(geometry.parts).toHaveLength(999);
    expect(geometry.parts.some((part) => part.component.id === "part1")).toBe(true);
    expect(geometry.parts.some((part) => part.component.id === "part2")).toBe(false);
    expect(setScene).toHaveBeenCalledOnce(); expect(flat.components).toHaveLength(1);
    expect(ports.scene.camera()).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(ports.applyDocumentSnapshot).not.toHaveBeenCalled();
    expect(ports.scheduleAutoCheckpoint).not.toHaveBeenCalled();
    ports.binding()!.doc.destroy();
  });

  it("reads a pending document revision without committing topology or 2D editing previews/history", () => {
    const binding = createCircuitDoc("pending-projection");
    const id = placeComponent(binding, "C-SCOPE", { x: 90_000, y: 60_000 });
    const history = new Map([[String(id), [0, 1]]]);
    const ports = refreshPorts({ binding: () => binding, cachedComponents: () => [],
      scene: scenePorts({ scopeHistory: history, tool: () => "place", wireOriginActive: () => true,
        wireDraft: () => [{ x: 0, y: 0 }], wireFlash: () => [{ x: 0, y: 0 }, { x: 100, y: 100 }],
        magnet: () => ({ x: 10, y: 10 }), guides: () => [{ kind: "x", value: 10 }],
        drag: () => ({ kind: "marquee", start: { x: 0, y: 0 }, current: { x: 100, y: 100 } }),
        proposalComponents: () => [{ typeId: "C-NOT", x: 10, y: 10 }],
      }),
    });
    const before = snapshotCircuit(binding);
    const complete = createStudioRefreshController(ports).projectionScene()!;
    expect(complete.components.map((part) => part.id)).toEqual([String(id)]);
    expect(complete.components[0]!.scope).toHaveLength(3);
    expect(history.get(String(id))).toEqual([0, 1]);
    expect(complete.preview).toBeUndefined(); expect(complete.marquee).toBeUndefined();
    expect(complete.magnet).toBeUndefined(); expect(complete.guides).toBeUndefined();
    expect(ports.renderer()!.setScene).not.toHaveBeenCalled();
    expect(ports.applyDocumentSnapshot).not.toHaveBeenCalled();
    expect(ports.setLastRefreshedDocumentRevision).not.toHaveBeenCalled();
    expect(ports.scheduleAutoCheckpoint).not.toHaveBeenCalled();
    expect(snapshotCircuit(binding)).toEqual(before);
    binding.doc.destroy();
  });

  it("frames mixed tall memory, code and rotated custom chips with their actual geometry", () => {
    const binding = createCircuitDoc("actual-group-bounds");
    const memory = placeComponent(binding, "C-ROM4", { x: 20, y: 20 }, { groupId: "g_parts" });
    placeComponent(binding, "C-CODE", { x: 160, y: 40 }, {
      groupId: "g_parts", code: "input a\noutput y\ny = a",
    });
    placeComponent(binding, "C-SUBCIRCUIT", { x: 300, y: 20 }, {
      groupId: "g_parts", refCircuitId: "child", rotation: 90,
    });
    const library = { child: { components: Array.from({ length: 18 }, (_, index) => ({
      id: `port${index}`, typeId: "C-INPUT", label: `Port ${index}`,
    })) } };
    const ports = refreshPorts({ binding: () => binding, scene: scenePorts({
      getComponentSize: (part) => componentSize(part, library),
    }) });
    const controller = createStudioRefreshController(ports);
    for (const rotation of [0, 90] as const) {
      setComponentFields(binding, memory, { rotation });
      controller.refresh();
      const snapshot = vi.mocked(ports.applyDocumentSnapshot).mock.calls.at(-1)![0];
      const group = snapshot.groups[0]!;
      expect(group.memberIds).toHaveLength(3);
      for (const part of listComponents(binding)) {
        const size = componentSize(part, library);
        expect(group.x).toBeLessThanOrEqual(part.x - 8);
        expect(group.y).toBeLessThanOrEqual(part.y - 8);
        expect(group.x + group.w).toBeGreaterThanOrEqual(part.x + size.w + 8);
        expect(group.y + group.h).toBeGreaterThanOrEqual(part.y + size.h + 8);
      }
      expect(ports.reportError).not.toHaveBeenCalled();
    }
    binding.doc.destroy();
  });

  it("updates cached group bounds when a child library grows without editing the parent sheet", () => {
    const binding = createCircuitDoc("loaded-child-bounds");
    placeComponent(binding, "C-SUBCIRCUIT", { x: 20, y: 20 }, {
      groupId: "g_child", refCircuitId: "child",
    });
    const library = { child: { components: [{ id: "a", typeId: "C-INPUT", label: "A" }] } };
    const size = (part: Parameters<typeof componentSize>[0]) => componentSize(part, library);
    const cached = listGroups(binding, size);
    const applyGroupGeometry = vi.fn();
    const ports = refreshPorts({
      binding: () => binding, lastRefreshedDocumentRevision: () => 4,
      cachedComponents: () => listComponents(binding), cachedGroups: () => cached,
      applyGroupGeometry, scene: scenePorts({ getComponentSize: size }),
    });
    library.child.components.push(...Array.from({ length: 17 }, (_, index) => ({
      id: `port${index}`, typeId: "C-INPUT", label: `Port ${index}`,
    })));
    createStudioRefreshController(ports).refresh();
    expect(ports.applyDocumentSnapshot).not.toHaveBeenCalled();
    expect(applyGroupGeometry).toHaveBeenCalledOnce();
    expect(applyGroupGeometry.mock.calls[0]![0][0].h).toBeGreaterThan(cached[0]!.h);
    expect(ports.scheduleAutoCheckpoint).not.toHaveBeenCalled();
    expect(ports.reportError).not.toHaveBeenCalled();
    binding.doc.destroy();
  });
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
