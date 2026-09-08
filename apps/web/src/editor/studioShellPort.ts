import type { Accessor, Setter } from "solid-js";
import type { CircuitBinding, YComponent, YWire } from "@signal-foundry/collab";
import type { CanvasRenderer } from "@signal-foundry/renderer";
import type { ConnectionVerdict } from "./wiring/connection";
import type { ChromeCpiScore } from "./studioBoardChromeOwner";
import type { WaveSample } from "./simulation/session";
import type { EditorCommand } from "./document/commands";
import type { StudioBoardChromeModelPorts } from "./studioBoardChromeModel";
import type { WorkspaceStateBarProps } from "./WorkspaceStateBar";
import type { StudioViewActionSlices } from "./studioViewActionSlices";
import type { ProjectDocument } from "@signal-foundry/project-model";

type Chrome = StudioBoardChromeModelPorts;
type Workspace = WorkspaceStateBarProps;

/** Typed composition seam for the workspace status and interactive board shell. */
export type StudioShellPort = {
  activeLayerId: Accessor<Chrome["activeLayerId"]>;
  activeMission: Accessor<Chrome["mission"]>;
  armedFoundryMod: Accessor<{ id: string; ref: string; name: string } | null>;
  clearArmedFoundry: () => void;
  askWhy: Chrome["askWhy"];
  assistLabelLocalized: Accessor<string>;
  beginGestureUndoCapture: () => void;
  binding: CircuitBinding | undefined;
  blueprintMode: Accessor<boolean>;
  blueprintStamp: Accessor<{ name?: string } | null>;
  boardBudget: Accessor<Chrome["metrics"]["budget"]>;
  cameraRevision?: Accessor<number>;
  breakArmed: Accessor<boolean>;
  breakpoints: Accessor<readonly string[]>;
  focusCanvas: Chrome["focusCanvas"];
  circuitLayers: Accessor<Chrome["layers"]>;
  circuitLibrary: Accessor<
    Parameters<typeof import("./workspace/accessibleStructure").buildAccessibleCircuitStructure>[1]
  >;
  cleanMode: Accessor<boolean>;
  collaborationState: Accessor<{
    mode: NonNullable<Workspace["remoteMode"]>;
    peerCount: number;
  }>;
  commentMode: Accessor<boolean>;
  compactShell: Accessor<boolean>;
  completedMissions: Accessor<readonly string[]>;
  componentCount: Accessor<number>;
  components: Accessor<readonly YComponent[]>;
  directWireActive: Accessor<boolean>;
  connectionVerdictCopy: (preview: ConnectionVerdict) => string;
  coreCpiLive: Accessor<ChromeCpiScore | null>;
  crossroadsResult: Accessor<Chrome["crossroadsResult"]>;
  cursorWorld: Accessor<{ x: number; y: number }>;
  ctxPos: Accessor<Chrome["ctxPos"]>;
  debugOpen: Accessor<boolean>;
  deckMode: Accessor<boolean>;
  dispatchDocumentCommand: {
    (command: Extract<EditorCommand, { type: "wire.update" }>): unknown;
    (command: Extract<EditorCommand, { type: "junction.add" }>): unknown;
    (command: Extract<EditorCommand, { type: "component.update" | "component.move" }>): unknown;
  };
  dockMoreOpen: Accessor<boolean>;
  documentRevision: Accessor<number>;
  downloadCurrentWorkspaceBackup: Workspace["onExportBackup"];
  drag: Accessor<{ kind: string } | null>;
  ercIssues: Accessor<NonNullable<Chrome["debug"]["ercIssues"]>>;
  explanation: Accessor<Chrome["debug"]["explanation"]>;
  enterModule: (component: YComponent) => void;
  editSelectedProperties: () => void;
  fitSelection: Chrome["fitSelection"];
  forceReduceMotion: Accessor<boolean>;
  goNextMission: Chrome["nextMission"];
  hydrationState: Accessor<Workspace["hydration"]>;
  inspectNode: Chrome["debug"]["onInspect"];
  isEmpty: Accessor<boolean>;
  junctions: Accessor<readonly { id: string | number; x: number; y: number }[]>;
  learningAssessment: Accessor<unknown | null>;
  magnet: Accessor<{ x: number; y: number } | null>;
  leftPanelOpen: Accessor<boolean>;
  localeId: Accessor<Chrome["locale"]>;
  locateErcIssue: Chrome["debug"]["onLocateIssue"];
  missionAssist: Accessor<{
    id: string;
    probesOnly?: boolean;
    allowSim: boolean;
    liveValues: boolean;
    requirePrediction: boolean;
    whyEnabled: boolean;
  }>;
  missionCheck: Accessor<Chrome["metrics"]["check"]>;
  makeChip: () => void | Promise<void>;
  moreOpen: Accessor<boolean>;
  nudgeZoom: Chrome["nudgeZoom"];
  observedComponentValues: () => unknown;
  onCanvasDblClick: Chrome["onDoubleClick"];
  onKeyDown: (event: KeyboardEvent) => void;
  onKeyUp: (event: KeyboardEvent) => void;
  onPointerDown: Chrome["onPointerDown"];
  onPointerMove: Chrome["onPointerMove"];
  pinWorld: (component: YComponent) => readonly {
    id: string;
    x: number;
    y: number;
    dir: "in" | "out" | "inout";
  }[];
  onPointerLeave: () => void;
  onPointerUp: Chrome["onPointerUp"];
  clearPlacePreview: () => void;
  onWheel: Chrome["onWheel"];
  online: Accessor<boolean>;
  choosePlayDirection: (direction: import("../lib/firstHourCampaign").FirstHourDirection) => Promise<void>;
  openMissionById: (
    id: string,
    opts?: { forceSeed?: boolean; bypassUnlock?: boolean },
  ) => void;
  packedSimValues: Accessor<Record<string, { bits: readonly string[] } | undefined>>;
  peerScreen: (peer: { x: number; y: number }) => { left: string; top: string };
  peers: Accessor<
    readonly {
      clientID: number;
      name: string;
      color: string;
      tool: string | null;
      x?: number;
      y?: number;
    }[]
  >;
  perfMode: Accessor<boolean>;
  persistedRevision: Accessor<number>;
  persistenceError: Accessor<unknown | null>;
  placeGestureReady: Accessor<boolean>;
  prevBreakValues: Readonly<Record<string, string>>;
  probeRows: Accessor<NonNullable<Chrome["debug"]["probes"]>>;
  props: {
    project: ProjectDocument;
    circuitId: string;
    circuitName: string;
    onSelectCircuit: (id: string) => void;
  };
  refresh: Chrome["refresh"];
  renderer: Accessor<CanvasRenderer | undefined>;
  resetZoom: Chrome["resetZoom"];
  retryCurrentDocumentPersistence: () => Promise<void>;
  retryingPersistence: Accessor<boolean>;
  role: Accessor<"owner" | "editor" | "viewer">;
  runMissionCheck: () => unknown;
  runSim: Chrome["runSim"];
  selectedIds: Accessor<readonly string[]>;
  selectedOne: Accessor<YComponent | null>;
  selectedWireHandleViews: Accessor<Chrome["handles"]>;
  selectedWireIds: Accessor<readonly string[]>;
  selectionMenu: Accessor<Chrome["selectionMenu"]>;
  setActiveThreadId: Chrome["collaboration"]["onOpenThread"];
  setBreakArmed: Chrome["setBreakArmed"];
  setBreakpoints: Setter<string[]>;
  setCanvasEl: Chrome["setCanvasEl"];
  setCommentMode: Chrome["setCommentMode"];
  setDebugOpen: Chrome["setDebugOpen"];
  setDockMoreOpen: Chrome["setDockMoreOpen"];
  setDrag: (gesture: unknown) => void;
  setIconOnlyAssets: Setter<boolean>;
  setInspectorTab: Chrome["setInspectorTab"];
  setLeftPanelOpen: Chrome["setLeftPanelOpen"];
  setMoreOpen: Chrome["setDockMoreOpen"];
  setPerfMode: (enabled: boolean) => void;
  setPrevBreakValues: Chrome["setPreviousBreakValues"];
  setRightPanelOpen: Chrome["setRightPanelOpen"];
  setSelectionMenu: Chrome["setSelectionMenu"];
  setShowGrid: Setter<boolean>;
  setShowValues: Chrome["setShowValues"];
  setStatus: Chrome["setStatus"];
  setTimedSim: Chrome["setTimedSim"];
  setTool: Chrome["setTool"];
  setVizLens: Chrome["setVizLens"];
  setWaveHistory: Setter<WaveSample[]>;
  setWaveT: (value: number) => void;
  waveT: number;
  showValues: Accessor<boolean>;
  signalNames: Accessor<Readonly<Record<string, string>>>;
  simNote: Accessor<string>;
  simRunning: Accessor<boolean>;
  simStats: Accessor<Chrome["debug"]["stats"]>;
  simTimePs: Accessor<number>;
  simValues: Accessor<Record<string, string>>;
  simulationDiagnostic: Accessor<NonNullable<Chrome["debug"]["simulationDiagnostic"]>>;
  spaceDown: Accessor<boolean>;
  timedSim: Accessor<boolean>;
  threads: Accessor<
    readonly {
      id: string;
      body: string;
      x: number;
      y: number;
      resolved: boolean;
      replies: readonly unknown[];
    }[]
  >;
  throughput: Accessor<Chrome["throughput"]>;
  toggleInputDrive: (componentId: string) => void;
  toggleWatch: Chrome["debug"]["onToggleWatch"];
  tool: Accessor<Chrome["tool"]>;
  uiScale: Accessor<string>;
  undo: { undoManager: { undoStack: readonly unknown[] } } | undefined;
  vizLens: Accessor<Chrome["vizLens"]>;
  watches: Accessor<string[]>;
  waveHistory: Accessor<WaveSample[]>;
  wireActive: Accessor<boolean>;
  wireConnectionPreview: Accessor<ConnectionVerdict | null>;
  wireCount: Accessor<number>;
  wireOrigin: Accessor<{
    compId: string;
    pinId: string;
    x: number;
    y: number;
  } | null>;
  wireHintPosition: Accessor<Chrome["wireHintPosition"]>;
  wires: Accessor<readonly YWire[]>;
  zoomLabel: Accessor<string>;
  leftoverSelection: StudioViewActionSlices["leftoverSelection"];
  selectionActions: StudioViewActionSlices["selectionActions"];
};
