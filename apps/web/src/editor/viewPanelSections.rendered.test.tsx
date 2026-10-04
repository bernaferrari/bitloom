import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import {
  StudioBoardOverlaysSection,
  StudioDesignRailSection,
  StudioMissionPanelSection,
} from "./viewPanelSections";
import { emptyMastery } from "../lib/mastery";
import { MISSIONS, missionById } from "../lib/missions";
import { loadOwnership } from "../lib/ownership";
import { createSignal } from "solid-js";
import { createCircuitDoc, placeComponent, listComponents, type CircuitBinding } from "@signal-foundry/collab";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

function overlaysCtx(overrides: Record<string, unknown> = {}) {
  return {
    localeId: () => "en",
    isEmpty: () => true,
    clearedToast: () => null,
    blueprintMode: () => false,
    activeMission: () => null,
    moduleStack: () => [],
    seedDemo: vi.fn(),
    leaveParentModule: vi.fn(),
    openSettingsSupport: vi.fn(),
    setInspectorTab: vi.fn(),
    setRightPanelOpen: vi.fn(),
    setRightOpen: vi.fn(),
    setStatus: vi.fn(),
    achToast: () => null,
    ghostToast: () => null,
    celebrate: () => false,
    clearFanfareKind: () => "clear",
    completedMissions: () => [],
    boardBudget: () => ({ gates: 0, modules: 0, wires: 0, contracts: 0, sealBudget: 0 }),
    foundryFloor: () => ({ modules: [], ghosts: {} }),
    clearNextLabId: () => null,
    nextUnlockToast: () => null,
    stuckOpen: () => false,
    notTipSnap: () => null,
    openMissionById: vi.fn(),
    setClearNextLabId: vi.fn(),
    setCelebrate: vi.fn(),
    boardRescueModel: () => ({
      visible: false,
      codeMode: false,
      wireReady: false,
      staticReview: false,
      bossStatic: false,
      recommendedType: null,
      predictionRequired: false,
    }),
    binding: () => undefined,
    components: () => [],
    choosePlaceType: vi.fn(),
    setSelectedIds: vi.fn(),
    setTool: vi.fn(),
    refresh: vi.fn(),
    focusBlueprintAnswer: vi.fn(),
    focusPredictionCoach: vi.fn(),
    bossPhase: () => "living",
    implLevel: () => "gate",
    boardWireBridgeModel: () => ({ visible: false }),
    runCoachAction: vi.fn(),
    primaryNext: () => null,
    hierarchyBlock: () => null,
    armedFoundryMod: () => null,
    pausedStudio: () => false,
    tool: () => "select",
    armFoundryModule: vi.fn(),
    wallMeterSnap: () => null,
    stampWidthModules: vi.fn(),
    chainWidthModules: vi.fn(),
    seqCoachSnap: () => null,
    labDockOpenChrome: () => false,
    edgeWaveStrip: () => ({ edges: [] }),
    timingCoachSnap: () => null,
    distributeClockTree: vi.fn(),
    stepClockEdge: vi.fn(),
    simRunning: () => false,
    setSimRunning: vi.fn(),
    runSim: vi.fn(),
    sampleSeqLabeledValues: vi.fn(),
    clockPhase: () => 0,
    setEdgeWave: vi.fn(),
    completedCountChrome: () => 0,
    goFoundryFloorNav: vi.fn(),
    runPrimaryNext: vi.fn(),
    selectedIds: () => [],
    foldModule: () => Promise.resolve(),
    seedMissionBoard: vi.fn(),
    pathChoiceNeeded: () => false,
    setLabHint: vi.fn(),
    setClearedToast: vi.fn(),
    setCampaignTick: vi.fn(),
    grantAchievement: vi.fn(),
    missionCheck: () => null,
    missionClearedModel: () => null,
    lastFailTrace: () => null,
    stageToast: () => null,
    stageToastUnlocks: () => [],
    stageToastNextId: () => null,
    labHint: () => null,
    stuckState: () => ({ lastSig: null }),
    collapse: () => false,
    collapseFailureModel: () => null,
    desktopInfo: () => null,
    keyboardTip: () => false,
    gamepadConnected: () => false,
    controllerTip: () => false,
    deckMode: () => false,
    quitConfirm: () => null,
    focusPref: () => ({}),
    setActiveMission: vi.fn(),
    persistWorkspaceMode: vi.fn(),
    setBlueprintMode: vi.fn(),
    setMissionCheck: vi.fn(),
    restoreActiveMissionSeed: vi.fn(),
    setStuckState: vi.fn(),
    setStuckOpen: vi.fn(),
    askWhyOnFail: vi.fn(),
    studyEvents: { recordHint: vi.fn() },
    setStageToast: vi.fn(),
    setStageToastNextId: vi.fn(),
    setStageToastUnlocks: vi.fn(),
    setKeyboardTip: vi.fn(),
    setControllerTip: vi.fn(),
    setPausedStudio: vi.fn(),
    setSettingsOpen: vi.fn(),
    setSettingsSupportOpen: vi.fn(),
    setQuitConfirm: vi.fn(),
    focusCmosForge: vi.fn(),
    setFocusPref: vi.fn(),
    goNextMission: vi.fn(),
    props: { project: { id: "p1", name: "Project" } },
    ...overrides,
  };
}

const livingDevice = () => ({
  grid: 2,
  demandResolution: 8,
  cells: [],
  emitterCount: 0,
  litCount: 0,
  socketsNeeded: 0,
  coverage: 0,
  coverageMet: false,
  measuredPixelHz: 0,
  flowing: false,
  capacity: 3,
  capacityNeed: 3,
  capacityOk: true,
  bottleneck: "none",
});

const demand = () => ({
  level: 1,
  tier: "matrix",
  resolution: 8,
  refreshHz: 15,
  colorBits: 1,
  pixelHz: 960,
  capacityNeed: 3,
});

function missionCtx(overrides: Record<string, unknown> = {}) {
  return {
    localeId: () => "en",
    inspectorTab: () => "mission",
    activeMission: () => MISSIONS.find((mission) => mission.id === "sf.and") ?? null,
    demandLevel: () => 1,
    demand,
    livingDevice,
    simRunning: () => false,
    demandSatisfied: () => false,
    livingGuideTip: () => null,
    completedMissions: () => [],
    tourStep: () => 0,
    onboard: () => ({ dismissed: true, done: [] }),
    showFullRailChrome: () => false,
    pathChoiceNeeded: () => false,
    labHint: () => null,
    campaignForUnlocks: () => ({ completed: [], certificationComplete: false }),
    masteryState: () => emptyMastery(),
    missionCheck: () => null,
    gate1ReadinessPct: () => 0,
    campaignEpoch: () => 0,
    effectiveRequirePrediction: () => false,
    lastFailTrace: () => null,
    glossaryFocus: () => null,
    clearedToast: () => null,
    checkEpoch: () => 0,
    ownershipState: () => loadOwnership(),
    predictionDraft: () => "",
    predLockedUi: () => false,
    blueprintMode: () => false,
    runSim: vi.fn(),
    setDemandLevel: vi.fn(),
    openSettingsSupport: vi.fn(),
    openMissionById: vi.fn(),
    setTourStep: vi.fn(),
    setOnboard: vi.fn(),
    setRailChromeMode: vi.fn(),
    setSettingsSupportOpen: vi.fn(),
    setSettingsOpen: vi.fn(),
    setStatus: vi.fn(),
    setCampaignEpoch: vi.fn(),
    setPredictionLockedSig: vi.fn(),
    getPredictionLocked: () => false,
    setPredictionDraft: vi.fn(),
    missionHostActions: {},
    missionAssist: () => ({ whyEnabled: false }),
    setInspectorTab: vi.fn(),
    setRightOpen: vi.fn(),
    setRightPanelOpen: vi.fn(),
    setGlossaryFocus: vi.fn(),
    setLabHint: vi.fn(),
    setCampaignTick: vi.fn(),
    grantAchievement: vi.fn(),
    setCheckEpoch: vi.fn(),
    props: { project: { id: "p1", name: "Project" }, circuitId: "c1", circuitName: "C" },
    ...overrides,
  };
}

function designRailCtx(overrides: Record<string, unknown> = {}) {
  return {
    ...missionCtx(),
    askWhy: vi.fn(),
    askWhyOnFail: vi.fn(),
    binding: () => null,
    buildNetlist: () => null,
    circImportReport: () => null,
    codeLang: () => "verilog",
    collaborationController: () => null,
    collaborationState: () => ({ mode: "local" }),
    components: () => [],
    copyRemixJson: vi.fn(),
    crystallizeUnlock: vi.fn(),
    dispatchDocumentCommand: vi.fn(),
    doResearch: vi.fn(),
    explanation: () => null,
    exportFsmBluespec: vi.fn(),
    exportNetlistBluespec: vi.fn(),
    exportPng: vi.fn(),
    exportStarlark: vi.fn(),
    exportSvg: vi.fn(),
    grantAchievement: vi.fn(),
    implLevel: () => "gate",
    importExport: {
      exportGit: vi.fn(),
      exportVhdl: vi.fn(),
      exportVerilog: vi.fn(),
      importCircFile: vi.fn(),
      scalarHdlCodeOrReport: vi.fn(),
    },
    inputDrives: () => ({}),
    inspectNode: vi.fn(),
    isaFamily: () => "riscv",
    leftoverSelection: {
      alignSelection: vi.fn(),
      distributeSelection: vi.fn(),
    },
    placeAluBitNest: vi.fn(),
    placeCodeToCircuit: vi.fn(),
    placeCpuFactory: vi.fn(),
    placeElaboratedNet: vi.fn(),
    placeFsmExample: vi.fn(),
    placeMinispecExample: vi.fn(),
    probeRows: () => [],
    repMode: () => "structural",
    researchProg: () => ({ unlocked: [], researched: [] }),
    rightPanelOpen: () => true,
    runMissionCheck: vi.fn(),
    runStarlarkSource: vi.fn(),
    selectedComponentCode: () => "",
    selectedIds: () => [],
    selectedOne: () => null,
    signalNames: () => [],
    selectionActions: {
      flipSelection: vi.fn(),
      groupSelection: vi.fn(),
      rotateSelection: vi.fn(),
      snapSelectionToGrid: vi.fn(),
      ungroupSelection: vi.fn(),
    },
    setCodeLang: vi.fn(),
    setCoreCpiLive: vi.fn(),
    setImplLevel: vi.fn(),
    setIsaFamily: vi.fn(),
    setModuleStack: vi.fn(),
    setRepMode: vi.fn(),
    setSimRunning: vi.fn(),
    simRunning: () => false,
    simStats: () => null,
    toggleInputDrive: vi.fn(),
    unlockProg: () => ({ crystallized: ["palette-basics"] }),
    wireCount: () => 0,
    ...overrides,
  };
}

describe("StudioBoardOverlaysSection", () => {
  it("shows the empty-board rescue surface and routes the starter seed action", () => {
    const ctx = overlaysCtx();
    rendered = renderSolid(() => <StudioBoardOverlaysSection ctx={ctx as never} />);
    expect(rendered.container.querySelector("[data-empty-board-title]")).not.toBeNull();
    (rendered.container.querySelector("button") as HTMLButtonElement).click();
    expect(ctx.seedDemo).toHaveBeenCalledOnce();
  });

  it("uses the live hydrated document for the Score Make Chip action", async () => {
    const [binding, setBinding] = createSignal<CircuitBinding>();
    const foldModule = vi.fn().mockResolvedValue(undefined);
    const setSelectedIds = vi.fn();
    const mission = missionById("sf.counter4")!;
    const ctx = overlaysCtx({
      binding,
      components: () => binding() ? listComponents(binding()!) : [],
      isEmpty: () => false,
      activeMission: () => mission,
      foldModule,
      setSelectedIds,
      props: { project: { id: "score-project", name: "Score Machine", metadata: { experience: "play", playMachine: "score" } } },
    });
    rendered = renderSolid(() => <StudioBoardOverlaysSection ctx={ctx as never} />);
    const hydrated = createCircuitDoc("score-hydrated" as never);
    const input = placeComponent(hydrated, "C-INPUT", { x: 0, y: 0 });
    const output = placeComponent(hydrated, "C-OUTPUT", { x: 160, y: 0 });
    placeComponent(hydrated, "C-CONTRACT", { x: -100, y: 0 });
    setBinding(hydrated);
    await vi.waitFor(() => expect(rendered!.container.querySelector("[data-score-make-chip]")).not.toBeNull());
    (rendered.container.querySelector("[data-score-make-chip]") as HTMLButtonElement).click();
    await Promise.resolve();
    expect(setSelectedIds).toHaveBeenCalledWith([input, output]);
    expect(foldModule).toHaveBeenCalledOnce();
    const replacement = createCircuitDoc("score-replaced" as never);
    const newInput = placeComponent(replacement, "C-INPUT", { x: 0, y: 0 });
    setBinding(replacement);
    (rendered.container.querySelector("[data-score-make-chip]") as HTMLButtonElement).click();
    await Promise.resolve();
    expect(setSelectedIds).toHaveBeenLastCalledWith([newInput]);
    expect(foldModule).toHaveBeenCalledTimes(2);
    hydrated.doc.destroy(); replacement.doc.destroy();
  });

  it("keeps a partial user selection when making a Score chip", async () => {
    const binding = createCircuitDoc("score-partial-fold" as never);
    const input = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    placeComponent(binding, "C-NOT", { x: 80, y: 0 });
    placeComponent(binding, "C-OUTPUT", { x: 160, y: 0 });
    const [selectedIds, setSelection] = createSignal<readonly string[]>([input]);
    const setSelectedIds = vi.fn((ids: string[]) => setSelection(ids));
    let folded: readonly string[] = [];
    const foldModule = vi.fn(async () => { folded = [...selectedIds()]; });
    const ctx = overlaysCtx({
      binding: () => binding,
      components: () => listComponents(binding),
      selectedIds,
      setSelectedIds,
      foldModule,
      isEmpty: () => false,
      activeMission: () => missionById("sf.counter4")!,
      props: { project: { id: "score-project", name: "Score Machine", metadata: { experience: "play", playMachine: "score" } } },
    });
    rendered = renderSolid(() => <StudioBoardOverlaysSection ctx={ctx as never} />);
    await vi.waitFor(() => expect(rendered!.container.querySelector("[data-score-make-chip]")).not.toBeNull());
    (rendered.container.querySelector("[data-score-make-chip]") as HTMLButtonElement).click();
    await Promise.resolve();
    expect(foldModule).toHaveBeenCalledOnce();
    expect(folded).toEqual([input]);
    expect(setSelectedIds).not.toHaveBeenCalled();
    binding.doc.destroy();
  });
});

describe("StudioMissionPanelSection", () => {
  it("renders the active mission rail only while the mission tab is active", () => {
    rendered = renderSolid(() => <StudioMissionPanelSection ctx={missionCtx() as never} />);
    const panel = rendered.container.querySelector("[data-mission-panel]");
    expect(panel).not.toBeNull();
    expect(panel?.getAttribute("data-mission-id")).toBe("sf.and");

    rendered?.dispose();
    rendered = renderSolid(() => (
      <StudioMissionPanelSection ctx={missionCtx({ inspectorTab: () => "props" }) as never} />
    ));
    expect(rendered.container.querySelector("[data-mission-panel]")).toBeNull();
  });
});

describe("StudioDesignRailSection", () => {
  it("mounts the first-run mission and complete right rail without runtime errors", () => {
    rendered = renderSolid(() => (
      <StudioDesignRailSection
        ctx={
          designRailCtx({
            inspectorTab: () => "mission",
            props: {
              project: { id: "p1", name: "Project", metadata: { experience: "play" } },
              circuitId: "c1",
              circuitName: "C",
            },
          }) as never
        }
      />
    ));

    expect(rendered.container.querySelector("[data-mission-panel]")).not.toBeNull();
    expect(rendered.container.querySelector(".cs-studio-right")).not.toBeNull();
    expect(rendered.container.querySelector("[data-inspector]")).not.toBeNull();
  });

  it("mounts while the active mission is still hydrating", () => {
    rendered = renderSolid(() => (
      <StudioDesignRailSection
        ctx={designRailCtx({ inspectorTab: () => "mission", activeMission: () => null }) as never}
      />
    ));

    expect(rendered.container.querySelector(".cs-studio-right")).not.toBeNull();
    expect(rendered.container.querySelector("[data-inspector]")).not.toBeNull();
  });
});
