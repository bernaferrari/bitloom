import type {
  CircuitBinding,
  YComponent,
  YGroup,
  YJunction,
  YThread,
  YWire,
} from "@signal-foundry/collab";
import {
  listComponents,
  listGroups,
  listJunctions,
  listThreads,
  listWires,
} from "@signal-foundry/collab";
import type { PackedLogicValue, Point } from "@signal-foundry/core";
import type { Logic } from "@signal-foundry/simulator-js";
import type { Camera, CanvasRenderer, Guide, Scene } from "@signal-foundry/renderer";
import type { PointerGesture } from "../gestures/state";
import { buildStudioScene, type SceneBuildInput, type SceneBuildResult } from "./sceneModel";

export type StudioDocumentSnapshot = Readonly<{
  components: readonly YComponent[];
  wires: readonly YWire[];
  junctions: readonly YJunction[];
  groups: readonly YGroup[];
}>;

export type StudioRefreshProfile = Readonly<{
  readMs: number;
  stateMs: number;
  sceneMs: number;
  totalMs: number;
  sceneComponents: number;
}>;

function samePoint(left: Point | null, right: Point | null): boolean {
  if (left === right) return true;
  return !!left && !!right && left.x === right.x && left.y === right.y;
}

export type StudioSceneRefreshPorts = Readonly<{
  camera: () => Camera;
  pinMap: () => Readonly<Record<string, string>>;
  viewport: () => Readonly<{ width: number; height: number }>;
  selectedIds: () => readonly string[];
  selectedWireIds: () => readonly string[];
  selectedGroupId: () => string | null;
  hoverId: () => string | null;
  drag: () => PointerGesture | null;
  packedSimValues: () => Readonly<Record<string, PackedLogicValue>>;
  simValues: () => Readonly<Record<string, Logic>>;
  inputDrives: () => Readonly<Record<string, Logic>>;
  blueprintMode: () => boolean;
  activeMissionScaffold: () => string | undefined;
  missionCheck: () => Readonly<{ ok: boolean; failOutputs?: readonly string[] }> | null;
  circuitLayers: () => readonly Readonly<{ id: string; visible?: boolean }>[];
  activeLayerId: () => string;
  ghostOtherLayers: () => boolean;
  showGrid: () => boolean;
  showLabels: () => boolean;
  showPinNames: () => boolean;
  showValues: () => boolean;
  animateFlow: () => boolean;
  highlightPorts: () => boolean;
  tool: () => string;
  placeType: () => string;
  cursorWorld: () => Point;
  wireDraft: () => readonly Point[] | null;
  wirePreviewPoints: () => readonly Point[] | null;
  wireConnectionPreview: () => Readonly<{ valid: boolean; reason?: string }> | null;
  wireFlash: () => readonly Point[] | null;
  wireOriginActive: () => boolean;
  magnetEnabled: () => boolean;
  magnet: () => Point | null;
  guidesEnabled: () => boolean;
  guides: () => readonly Guide[];
  timedSimulation: () => boolean;
  wireFlow: () => Readonly<Record<string, number>>;
  simulationTimePs: () => number;
  proposalComponents: () => readonly Readonly<{
    id?: string;
    typeId: string;
    x: number;
    y: number;
    label?: string;
  }>[];
  scopeHistory: Map<string, readonly number[]>;
  getComponentSize: (component: YComponent) => Readonly<{ w: number; h: number }>;
  getComponentGeometry: SceneBuildInput["getComponentGeometry"];
  getWorldPins: SceneBuildInput["getWorldPins"];
  getNearestPin: SceneBuildInput["getNearestPin"];
  getPackedInputValue: SceneBuildInput["getPackedInputValue"];
  getComponentLabel: (component: YComponent) => string;
  getProposalLabel: (typeId: string, label?: string) => string;
  getPlaceLabel: (typeId: string) => string;
  getWirePreviewRadius: () => number;
  snapPoint: (point: Point) => Point;
  orthogonalize: (start: Point, end: Point) => readonly Point[];
}>;

export type StudioRefreshPorts = Readonly<{
  binding: () => CircuitBinding | undefined;
  renderer: () => CanvasRenderer | undefined;
  documentRevision: () => number;
  lastRefreshedDocumentRevision: () => number;
  setLastRefreshedDocumentRevision: (revision: number) => void;
  syncLayersFromDoc: () => void;
  cachedComponents: () => readonly YComponent[];
  cachedWires: () => readonly YWire[];
  cachedJunctions: () => readonly YJunction[];
  cachedGroups: () => readonly YGroup[];
  applyDocumentSnapshot: (snapshot: StudioDocumentSnapshot) => void;
  applyGroupGeometry?: (groups: readonly YGroup[]) => void;
  scheduleAutoCheckpoint: () => void;
  setThreads: (threads: readonly YThread[]) => void;
  syncPresence: () => void;
  scene: StudioSceneRefreshPorts;
  setMagnet: (point: Point | null | undefined) => void;
  updateContextToolbar: (bounds: SceneBuildResult["selectionBounds"]) => void;
  setZoomLabel: (label: string) => void;
  formatZoom: (zoom: number) => string;
  refreshUndoFlags: () => void;
  commitProfile: (profile: StudioRefreshProfile) => void;
  reportError: (error: unknown) => void;
}>;

function sceneValues(ports: StudioSceneRefreshPorts): Readonly<Record<string, string>> {
  if (ports.blueprintMode() || ports.activeMissionScaffold() === "blueprint") return {};
  const packed = ports.packedSimValues();
  if (Object.keys(packed).length > 0) {
    return Object.fromEntries(
      Object.entries(packed).map(([node, value]) => [node, value.bits.join("")]),
    );
  }
  return ports.simValues();
}

function failHighlightIds(
  ports: StudioSceneRefreshPorts,
  components: readonly YComponent[],
): readonly string[] | undefined {
  const check = ports.missionCheck();
  if (!check || check.ok || !check.failOutputs?.length) return undefined;
  const expected = new Set(check.failOutputs.map((output) => output.toUpperCase()));
  const ids = components
    .filter((component) => {
      const type = component.typeId;
      return (
        (type === "C-OUTPUT" || type === "C-LED") &&
        expected.has(String(component.label ?? "").toUpperCase())
      );
    })
    .map((component) => String(component.id));
  return ids.length > 0 ? ids : undefined;
}

function buildSceneInput(
  ports: StudioSceneRefreshPorts,
  snapshot: StudioDocumentSnapshot,
): SceneBuildInput {
  const connectionPreview = ports.wireConnectionPreview();
  const highlights = failHighlightIds(ports, snapshot.components);
  const input: SceneBuildInput = {
    components: snapshot.components,
    wires: snapshot.wires,
    junctions: snapshot.junctions,
    groups: snapshot.groups,
    camera: ports.camera(),
    viewport: ports.viewport(),
    selectedIds: ports.selectedIds(),
    selectedWireIds: ports.selectedWireIds(),
    selectedGroupId: ports.selectedGroupId(),
    hoverId: ports.hoverId(),
    drag: ports.drag(),
    values: sceneValues(ports),
    pinMap: ports.pinMap(),
    inputDrives: ports.inputDrives(),
    layers: ports.circuitLayers(),
    activeLayerId: ports.activeLayerId(),
    ghostOtherLayers: ports.ghostOtherLayers(),
    showGrid: ports.showGrid(),
    showLabels: ports.showLabels(),
    showPinNames: ports.showPinNames(),
    showValues: ports.showValues(),
    animateFlow: ports.animateFlow(),
    highlightPorts: ports.highlightPorts(),
    tool: ports.tool(),
    placeType: ports.placeType(),
    cursorWorld: ports.cursorWorld(),
    wireDraft: ports.wireDraft(),
    wirePreviewPoints: ports.wirePreviewPoints(),
    wireConnectionPreview: connectionPreview,
    wireFlash: ports.wireFlash(),
    wireOriginActive: ports.wireOriginActive(),
    magnetEnabled: ports.magnetEnabled(),
    magnet: ports.magnet(),
    guidesEnabled: ports.guidesEnabled(),
    guides: ports.guides(),
    timedSimulation: ports.timedSimulation(),
    wireFlow: ports.wireFlow(),
    simulationTimePs: ports.simulationTimePs(),
    proposalComponents: ports.proposalComponents(),
    ...(highlights ? { failHighlightIds: highlights } : {}),
    scopeHistory: ports.scopeHistory,
    getComponentSize: ports.getComponentSize,
    getComponentGeometry: ports.getComponentGeometry,
    getWorldPins: ports.getWorldPins,
    getNearestPin: ports.getNearestPin,
    getPackedInputValue: ports.getPackedInputValue,
    getComponentLabel: ports.getComponentLabel,
    getProposalLabel: ports.getProposalLabel,
    getPlaceLabel: ports.getPlaceLabel,
    getWirePreviewRadius: ports.getWirePreviewRadius,
    getWirePreviewReason: () => connectionPreview?.reason,
    snapPoint: ports.snapPoint,
    orthogonalize: ports.orthogonalize,
  };
  return input;
}

/** Coordinates document reads, retained-scene commits, and refresh diagnostics. */
export function createStudioRefreshController(ports: StudioRefreshPorts) {
  function documentSnapshot(binding: CircuitBinding, changed: boolean): StudioDocumentSnapshot {
    const components = changed ? listComponents(binding) : ports.cachedComponents();
    const cachedGroups = ports.cachedGroups();
    return {
      components,
      wires: changed ? listWires(binding) : ports.cachedWires(),
      junctions: changed ? listJunctions(binding) : ports.cachedJunctions(),
      // Child-library loading can resize a chip without changing this sheet's revision.
      groups:
        changed || cachedGroups.length
          ? listGroups(binding, ports.scene.getComponentSize, components)
          : cachedGroups,
    };
  }
  return {
    /** A read-only complete circuit scene for cameras independent of the 2D viewport. */
    projectionScene(): Scene | undefined {
      const binding = ports.binding();
      if (!binding) return undefined;
      try {
        const changed = ports.lastRefreshedDocumentRevision() !== ports.documentRevision();
        const input = buildSceneInput(ports.scene, documentSnapshot(binding, changed));
        return buildStudioScene({
          ...input,
          cullViewport: false,
          ghostOtherLayers: true,
          tool: "select",
          proposalComponents: [],
          hoverId: null,
          drag: null,
          wireOriginActive: false,
          wireDraft: null,
          wirePreviewPoints: null,
          wireFlash: null,
          magnetEnabled: false,
          magnet: null,
          guidesEnabled: false,
          guides: [],
          // Scope construction appends a display sample. This read must not advance 2D history.
          scopeHistory: new Map(input.scopeHistory),
        }).scene;
      } catch (error) {
        ports.reportError(error);
        return undefined;
      }
    },
    refresh(): void {
      const binding = ports.binding();
      const renderer = ports.renderer();
      if (!binding || !renderer) return;
      try {
        const started = performance.now();
        const revision = ports.documentRevision();
        const documentChanged = ports.lastRefreshedDocumentRevision() !== revision;
        if (documentChanged) ports.syncLayersFromDoc();
        const cachedGroups = ports.cachedGroups();
        const snapshot = documentSnapshot(binding, documentChanged);
        const readFinished = performance.now();

        if (documentChanged) {
          ports.setLastRefreshedDocumentRevision(revision);
          ports.applyDocumentSnapshot(snapshot);
          ports.scheduleAutoCheckpoint();
          ports.setThreads(listThreads(binding));
        } else if (
          snapshot.groups.some((group, index) => {
            const cached = cachedGroups[index];
            return (
              !cached ||
              group.x !== cached.x ||
              group.y !== cached.y ||
              group.w !== cached.w ||
              group.h !== cached.h
            );
          })
        ) {
          ports.applyGroupGeometry?.(snapshot.groups);
        }
        ports.syncPresence();
        const stateFinished = performance.now();
        const result = buildStudioScene(buildSceneInput(ports.scene, snapshot));
        const sceneFinished = performance.now();
        if (
          result.nextMagnet !== undefined &&
          !samePoint(result.nextMagnet, ports.scene.magnet())
        ) {
          ports.setMagnet(result.nextMagnet);
        }
        ports.updateContextToolbar(result.selectionBounds);
        ports.setZoomLabel(ports.formatZoom(renderer.getCamera().zoom));
        renderer.setScene(result.scene);
        ports.refreshUndoFlags();
        ports.commitProfile({
          readMs: readFinished - started,
          stateMs: stateFinished - readFinished,
          sceneMs: sceneFinished - stateFinished,
          totalMs: sceneFinished - started,
          sceneComponents: result.scene.components.length,
        });
      } catch (error) {
        ports.reportError(error);
      }
    },
  };
}
