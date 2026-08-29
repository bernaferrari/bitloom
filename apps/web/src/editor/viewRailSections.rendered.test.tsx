import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { Route, Router } from "@solidjs/router";
import { StudioLeftRailSection, StudioTopBarSection } from "./viewRailSections";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

function leftRailCtx(overrides: Record<string, unknown> = {}) {
  return {
    leftPanelOpen: () => true,
    localeId: () => "en",
    leftPanel: () => "assets",
    setLeftPanel: vi.fn(),
    assetQuery: () => "",
    paletteFocus: () => 0,
    paletteGroups: () => [],
    flatPalette: () => [],
    libCollapsed: () => ({}),
    iconOnlyAssets: () => false,
    placeType: () => null,
    tool: () => "select",
    activeMission: () => null,
    components: () => [],
    setAssetQuery: vi.fn(),
    setPaletteFocus: vi.fn(),
    setLibCollapsed: vi.fn(),
    choosePlaceType: vi.fn(),
    treeFocusRequest: () => null,
    circuitLayers: () => [],
    activeLayerId: () => null,
    wires: () => [],
    nodeByCompPin: () => ({}),
    simValues: () => ({}),
    selectedIds: () => [],
    selectedWireIds: () => [],
    projectLive: () => ({ circuits: [] }),
    moduleStack: () => [],
    ghostOtherLayers: () => false,
    ownershipState: () => ({}),
    ownershipFrontierSnap: () => null,
    achievements: () => ({ unlocked: [] }),
    openSettingsSupport: vi.fn(),
    setGhostOtherLayers: vi.fn(),
    refresh: vi.fn(),
    binding: null,
    selectLayer: vi.fn(),
    setLayers: vi.fn(),
    syncLayersFromDoc: vi.fn(),
    setSelectedIds: vi.fn(),
    setTool: vi.fn(),
    setInspectorTab: vi.fn(),
    setRightPanelOpen: vi.fn(),
    fitSelection: vi.fn(),
    setSelectedWireIds: vi.fn(),
    placePocketModule: vi.fn(),
    placeCpuFactory: vi.fn(),
    versionName: () => "",
    versions: () => [],
    versionDiff: () => null,
    compareVersionId: () => null,
    setVersionName: vi.fn(),
    versionActions: {
      saveNamedVersion: vi.fn(),
      compareNamedVersion: vi.fn(),
      restoreNamedVersion: vi.fn(),
    },
    setVersionDiff: vi.fn(),
    setCompareVersionId: vi.fn(),
    ...overrides,
  };
}

function topBarCtx(overrides: Record<string, unknown> = {}) {
  return {
    localeId: () => "en",
    props: {
      circuitId: "c1",
      circuitName: "Test circuit",
      project: { id: "p1", name: "Project" },
      onSelectCircuit: vi.fn(),
    },
    projectLive: () => ({ circuits: [{ id: "c1", name: "Test circuit" }] }),
    moduleStack: () => [],
    setModuleStack: vi.fn(),
    setStatus: vi.fn(),
    openSettingsSupport: vi.fn(),
    refreshCircuitLibrary: vi.fn(),
    setProjectLive: vi.fn(),
    canUndo: () => true,
    canRedo: () => false,
    status: () => "Ready to build",
    muteSimSound: () => false,
    moreOpen: () => false,
    missionAssist: () => ({ id: "none", aiEnabled: false }),
    performHistory: vi.fn(),
    undo: null,
    setMuteSimSound: vi.fn(),
    setPausedStudio: vi.fn(),
    setMoreOpen: vi.fn(),
    runSim: vi.fn(),
    setMissionOpen: vi.fn(),
    setInspectorTab: vi.fn(),
    setRightPanelOpen: vi.fn(),
    exportBlif: vi.fn(),
    runAgentBuilder: vi.fn(),
    saveBlueprint: vi.fn(),
    foldModule: () => Promise.resolve(),
    setLeftPanel: vi.fn(),
    setSettingsOpen: vi.fn(),
    setSettingsSupportOpen: vi.fn(),
    versionActions: { saveVersion: vi.fn() },
    importExport: { exportVhdl: vi.fn(), exportVerilog: vi.fn() },
    settingsOpen: () => false,
    currentWorkspaceProject: () => null,
    desktopInfo: () => null,
    playMs: () => 0,
    settingsSupportOpen: () => false,
    achievements: () => ({ unlocked: [] }),
    cleanMode: () => false,
    perfMode: () => false,
    stayOnClear: () => false,
    forceReduceMotion: () => false,
    deckMode: () => false,
    uiScale: () => 1,
    setCleanMode: vi.fn(),
    setPerfMode: vi.fn(),
    setStayOnClear: vi.fn(),
    setForceReduceMotion: vi.fn(),
    setDeckMode: vi.fn(),
    setUiScale: vi.fn(),
    setLocaleId: vi.fn(),
    exportStudyData: vi.fn(),
    studyConsent: () => false,
    setStudyConsent: vi.fn(),
    setCampaignTick: vi.fn(),
    setCompletedMissions: vi.fn(),
    resetAllProgress: vi.fn(),
    ...overrides,
  };
}

describe("StudioLeftRailSection", () => {
  it("threads the rail tabs from ctx and routes panel changes back", () => {
    const ctx = leftRailCtx();
    rendered = renderSolid(() => <StudioLeftRailSection ctx={ctx as never} />);
    const tabs = rendered.container.querySelectorAll("[data-left-panel]");
    expect([...tabs].map((tab) => tab.getAttribute("data-left-panel"))).toEqual([
      "assets",
      "layers",
      "versions",
    ]);
    (rendered.container.querySelector('[data-left-panel="layers"]') as HTMLButtonElement).click();
    expect(ctx.setLeftPanel).toHaveBeenCalledWith("layers");
  });

  it("keeps the rail closed when the ctx reports it collapsed", () => {
    rendered = renderSolid(() => (
      <StudioLeftRailSection ctx={leftRailCtx({ leftPanelOpen: () => false }) as never} />
    ));
    expect(rendered.container.querySelector("[data-left-panel]")).toBeNull();
  });
});

describe("StudioTopBarSection", () => {
  it("threads undo state and routes history actions through ctx", () => {
    const ctx = topBarCtx();
    rendered = renderSolid(() => (
      <Router>
        <Route path="/" component={() => <StudioTopBarSection ctx={ctx as never} />} />
      </Router>
    ));
    const undo = rendered.container.querySelector("[data-undo]") as HTMLButtonElement;
    expect(undo).not.toBeNull();
    expect(undo.hasAttribute("disabled")).toBe(false);
    undo.click();
    expect(ctx.performHistory).toHaveBeenCalledWith(false);
    expect(
      (rendered.container.querySelector("[data-redo]") as HTMLButtonElement).hasAttribute(
        "disabled",
      ),
    ).toBe(true);
  });

  it("renders the live status line from ctx", () => {
    rendered = renderSolid(() => (
      <Router>
        <Route path="/" component={() => <StudioTopBarSection ctx={topBarCtx() as never} />} />
      </Router>
    ));
    expect(rendered.container.textContent).toContain("Ready to build");
  });
});
