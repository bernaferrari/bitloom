import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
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
    paletteBrowseAll: () => false,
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
    setPaletteBrowseAll: vi.fn(),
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
    revealSelection: vi.fn(),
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
    projectLive: () => ({
      circuits: [{ id: "c1", name: "Test circuit" }],
      metadata: { experience: "studio" },
    }),
    moduleStack: () => [],
    setModuleStack: vi.fn(),
    setStatus: vi.fn(),
    openSettingsSupport: vi.fn(),
    refreshCircuitLibrary: vi.fn(),
    setProjectLive: vi.fn(),
    canUndo: () => true,
    canRedo: () => false,
    status: () => "Ready to build",
    components: () => [{}, {}, {}],
    wires: () => [{}, {}],
    simNote: () => "Settled in 2Δ",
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
  it("reveals a selected tree part without requesting a zoom-to-selection", async () => {
    const ctx = leftRailCtx({
      leftPanel: () => "layers",
      components: () => [{ id: "part-a", typeId: "C-NOT", label: "Inverter", x: 10, y: 20 }],
      ownershipState: () => ({ modules: {} }),
      ownershipFrontierSnap: () => ({ owned: 0, borrowed: 0, total: 0 }),
    });
    rendered = renderSolid(() => <StudioLeftRailSection ctx={ctx as never} />);
    (rendered.container.querySelector("[data-object-component]") as HTMLElement).click();
    await Promise.resolve();
    expect(ctx.setSelectedIds).toHaveBeenCalledWith(["part-a"]);
    expect(ctx.setRightPanelOpen).toHaveBeenCalledWith(true);
    expect(ctx.revealSelection).toHaveBeenCalledOnce();
    expect(ctx.fitSelection).not.toHaveBeenCalled();
  });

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

  it("renders one compact learner-facing board status instead of counters and delta jargon", () => {
    rendered = renderSolid(() => (
      <Router>
        <Route path="/" component={() => <StudioTopBarSection ctx={topBarCtx() as never} />} />
      </Router>
    ));
    const status = rendered.container.querySelector('[role="status"]');
    expect(status?.textContent).toBe("Ready");
    expect(status?.classList.contains("sr-only")).toBe(true);
    expect(rendered.container.textContent).not.toContain("3 parts, 2 wires");
    expect(rendered.container.textContent).not.toContain("Settled in 2Δ");
  });

  it("keeps secondary workspace controls in More and leaves Share readable", async () => {
    const [moreOpen, setMoreOpen] = createSignal(false);
    const setMuted = vi.fn();
    const pause = vi.fn();
    const ctx = topBarCtx({
      moreOpen,
      setMoreOpen,
      setMuteSimSound: setMuted,
      setPausedStudio: pause,
    });
    rendered = renderSolid(() => (
      <Router>
        <Route path="/" component={() => <StudioTopBarSection ctx={ctx as never} />} />
      </Router>
    ));

    const topBar = rendered.container.querySelector(".cs-studio-top") as HTMLElement;
    expect(topBar.querySelectorAll(".cs-topbar-cluster")).toHaveLength(2);
    expect(topBar.querySelector("[data-mute]")).toBeNull();
    expect(topBar.querySelector("[data-studio-pause]")).toBeNull();
    expect(topBar.querySelector("[data-theme-toggle]")).toBeNull();
    expect(topBar.querySelector("[data-open-share]")?.textContent).toContain("Share");
    expect(topBar.querySelector("[data-undo]")?.getAttribute("aria-keyshortcuts")).toContain(
      "Meta+Z",
    );

    (topBar.querySelector("[data-more-menu]") as HTMLButtonElement).click();
    await Promise.resolve();
    const menu = topBar.querySelector("#studio-more-command-menu") as HTMLElement;
    expect(menu.getAttribute("aria-label")).toBe("More");
    expect(menu.querySelector('[data-topbar-utility="pause"]')?.textContent).toContain(
      "Pause simulation",
    );
    expect(document.activeElement).toBe(menu.querySelector('[data-topbar-utility="pause"]'));

    (menu.querySelector('[data-topbar-utility="sound"]') as HTMLButtonElement).click();
    expect(setMuted).toHaveBeenCalledWith(true);
    expect(moreOpen()).toBe(false);

    (topBar.querySelector("[data-more-menu]") as HTMLButtonElement).click();
    await Promise.resolve();
    (topBar.querySelector('[data-topbar-utility="pause"]') as HTMLButtonElement).click();
    expect(pause).toHaveBeenCalledWith(true);
  });

  it("removes collaboration entry points from Play chrome", () => {
    const ctx = topBarCtx({
      projectLive: () => ({
        circuits: [{ id: "c1", name: "Test circuit" }],
        metadata: { experience: "play" },
      }),
    });
    rendered = renderSolid(() => (
      <Router>
        <Route path="/" component={() => <StudioTopBarSection ctx={ctx as never} />} />
      </Router>
    ));
    expect(rendered.container.querySelector("[data-open-share]")).toBeNull();
  });
});
