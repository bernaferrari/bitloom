import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioBoardOverlaysSection, StudioMissionPanelSection } from "./viewPanelSections";
import { emptyMastery } from "../lib/mastery";
import { MISSIONS } from "../lib/missions";
import { loadOwnership } from "../lib/ownership";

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
    binding: null,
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
    pathDelayedReady: () => false,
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

describe("StudioBoardOverlaysSection", () => {
  it("shows the empty-board rescue surface and routes the starter seed action", () => {
    const ctx = overlaysCtx();
    rendered = renderSolid(() => <StudioBoardOverlaysSection ctx={ctx as never} />);
    expect(rendered.container.querySelector("[data-empty-board-title]")).not.toBeNull();
    (rendered.container.querySelector("button") as HTMLButtonElement).click();
    expect(ctx.seedDemo).toHaveBeenCalledOnce();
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
