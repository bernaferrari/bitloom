import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { Route, Router } from "@solidjs/router";
import {
  addWire,
  createCircuitDoc,
  listComponents,
  listLayers,
  listWires,
  LocalAwareness,
  placeComponent,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { StudioLeftRailSection, StudioTopBarSection } from "./viewRailSections";
import { createStudioCollaborationController } from "./collaboration/studioCollaborationController";
import type { GeometryCircuitLibrary } from "./document/componentGeometry";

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
    canMutate: () => true,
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
  it("navigates library, layers, and history with roving keyboard focus without editing the circuit", () => {
    const [panel, setPanel] = createSignal<"assets" | "layers" | "versions">("assets");
    const ctx = leftRailCtx({
      leftPanel: panel,
      setLeftPanel: setPanel,
      ownershipState: () => ({ modules: {} }),
      ownershipFrontierSnap: () => ({ owned: 0, borrowed: 0, total: 0 }),
    });
    rendered = renderSolid(() => <StudioLeftRailSection ctx={ctx as never} />);
    const tab = (id: string) =>
      rendered!.container.querySelector<HTMLButtonElement>(`[data-left-panel="${id}"]`)!;
    const press = (key: string, modifiers: KeyboardEventInit = {}) =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", {
          key,
          bubbles: true,
          cancelable: true,
          ...modifiers,
        }),
      );
    const assertActive = (id: string) => {
      expect(panel()).toBe(id);
      expect(document.activeElement).toBe(tab(id));
      expect(tab(id).tabIndex).toBe(0);
      const activePanel = rendered!.container.querySelector('[role="tabpanel"]')!;
      expect(tab(id).getAttribute("aria-controls")).toBe(activePanel.id);
      expect(activePanel.getAttribute("aria-labelledby")).toBe(tab(id).id);
      for (const other of ["assets", "layers", "versions"].filter((entry) => entry !== id)) {
        expect(tab(other).tabIndex).toBe(-1);
        expect(tab(other).getAttribute("aria-selected")).toBe("false");
      }
    };
    tab("assets").focus();
    assertActive("assets");
    press("ArrowRight");
    assertActive("layers");
    press("End");
    assertActive("versions");
    press("ArrowRight");
    assertActive("assets");
    press("ArrowLeft");
    assertActive("versions");
    press("Home");
    assertActive("assets");
    press("ArrowRight", { ctrlKey: true });
    assertActive("assets");
    expect(ctx.setLayers).not.toHaveBeenCalled();
    expect(ctx.choosePlaceType).not.toHaveBeenCalled();
    expect(ctx.versionActions.restoreNamedVersion).not.toHaveBeenCalled();
  });

  it("guards late layer mutations with the current authorization without blocking navigation", () => {
    const binding = createCircuitDoc(createCircuitId());
    const initial = listLayers(binding);
    let role: "owner" | "viewer" | "editor" = "owner";
    const controller = createStudioCollaborationController({
      localRoomId: "layer-authorization",
      storageKey: "layer-authorization-room",
      credentialKey: "layer-authorization-credential",
      awareness: new LocalAwareness(),
      getDocument: () => binding.doc,
      replaceDocument: vi.fn(),
      onState: vi.fn(),
      onRole: vi.fn(),
      onAwarenessChange: vi.fn(),
      getLocalRole: () => role,
    });
    const ctx = leftRailCtx({
      binding,
      canMutate: () => controller.canMutate(),
      leftPanel: () => "layers",
      circuitLayers: () => listLayers(binding),
      activeLayerId: () => initial[0]!.id,
      ownershipState: () => ({ modules: {} }),
      ownershipFrontierSnap: () => ({ owned: 0, borrowed: 0, total: 0 }),
    });
    rendered = renderSolid(() => <StudioLeftRailSection ctx={ctx as never} />);
    const add = rendered.container.querySelector<HTMLButtonElement>("[data-layers-add]")!;
    const visibility = rendered.container.querySelector<HTMLButtonElement>(
      `[data-layer-visibility="${initial[0]!.id}"]`,
    )!;
    expect(add.disabled).toBe(false);
    let revisions = 0;
    binding.doc.on("update", () => revisions++);

    // Model a callback delivered after permission changes, before the UI rerenders.
    role = "viewer";
    add.click();
    visibility.click();
    expect(listLayers(binding)).toEqual(initial);
    expect(revisions).toBe(0);
    expect(ctx.syncLayersFromDoc).not.toHaveBeenCalled();
    rendered.container
      .querySelector<HTMLButtonElement>(`[data-layer-select="${initial[0]!.id}"]`)!
      .click();
    expect(ctx.selectLayer).toHaveBeenCalledWith(initial[0]!.id);

    role = "editor";
    visibility.click();
    expect(listLayers(binding)[0]!.visible).toBe(false);
    add.click();
    expect(listLayers(binding)).toHaveLength(initial.length + 1);
    expect(revisions).toBe(2);
    expect(ctx.selectLayer).toHaveBeenLastCalledWith(`L${initial.length}`);
    controller.destroy();
    binding.doc.destroy();
  });

  it("updates layer mutation availability when editing permissions change", () => {
    const [canMutate, setCanMutate] = createSignal(false);
    const ctx = leftRailCtx({
      canMutate,
      leftPanel: () => "layers",
      circuitLayers: () => [{ id: "L0", name: "Logic", visible: true, locked: false, z: 0 }],
      activeLayerId: () => "L0",
      ownershipState: () => ({ modules: {} }),
      ownershipFrontierSnap: () => ({ owned: 0, borrowed: 0, total: 0 }),
    });
    rendered = renderSolid(() => <StudioLeftRailSection ctx={ctx as never} />);
    const button = (selector: string) =>
      rendered!.container.querySelector<HTMLButtonElement>(selector)!;
    expect(button("[data-layers-add]").disabled).toBe(true);
    expect(button("[data-layer-visibility]").disabled).toBe(true);
    expect(button("[data-layer-select]").disabled).toBe(false);
    expect(button("[data-layers-ghost]").disabled).toBe(false);
    setCanMutate(true);
    expect(button("[data-layers-add]").disabled).toBe(false);
    expect(button("[data-layer-visibility]").disabled).toBe(false);
    setCanMutate(false);
    expect(button("[data-layers-add]").disabled).toBe(true);
    expect(button("[data-layer-visibility]").disabled).toBe(true);
  });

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

  it("keeps compact object-tree inspection open while selecting and revealing a part", async () => {
    const binding = createCircuitDoc(createCircuitId());
    const part = placeComponent(binding, "C-NOT", { x: 10, y: 20 }, { label: "Inverter" });
    const [open, setOpen] = createSignal(true);
    const [selected, setSelected] = createSignal<string[]>([]);
    const setSelectedIds = vi.fn((ids: string[]) => setSelected(ids));
    const setRightPanelOpen = vi.fn((next: boolean) => {
      if (next) setOpen(false);
    });
    const ctx = leftRailCtx({
      compactShell: () => true,
      leftPanelOpen: open,
      leftPanel: () => "layers",
      components: () => listComponents(binding),
      selectedIds: selected,
      setSelectedIds,
      setRightPanelOpen,
      ownershipState: () => ({ modules: {} }),
      ownershipFrontierSnap: () => ({ owned: 0, borrowed: 0, total: 0 }),
    });
    rendered = renderSolid(() => <StudioLeftRailSection ctx={ctx as never} />);
    rendered.container.querySelector<HTMLElement>(`[data-object-component="${part}"]`)!.click();
    await Promise.resolve();
    expect(setSelectedIds).toHaveBeenCalledWith([part]);
    expect(ctx.setTool).toHaveBeenCalledWith("select");
    expect(ctx.setInspectorTab).toHaveBeenCalledWith("props");
    expect(ctx.revealSelection).toHaveBeenCalledOnce();
    expect(ctx.fitSelection).not.toHaveBeenCalled();
    expect(setRightPanelOpen).not.toHaveBeenCalled();
    expect(
      rendered.container
        .querySelector(`[data-object-component="${part}"]`)
        ?.getAttribute("aria-selected"),
    ).toBe("true");
    expect(rendered.container.querySelector("[data-object-tree]")).not.toBeNull();
    binding.doc.destroy();
  });

  it("clears an unrelated wire selection for exclusive tree selection and keeps Shift selection additive", () => {
    const binding = createCircuitDoc(createCircuitId());
    const first = placeComponent(binding, "C-NOT", { x: 10, y: 20 }, { label: "First" });
    const second = placeComponent(binding, "C-NOT", { x: 110, y: 20 }, { label: "Second" });
    const output = placeComponent(binding, "C-OUTPUT", { x: 230, y: 20 });
    const wire = addWire(
      binding,
      [
        { x: 150, y: 34 },
        { x: 230, y: 34 },
      ],
      {
        start: { componentId: second, pinId: "y" },
        end: { componentId: output, pinId: "a" },
      },
    );
    const [selectedIds, setSelectedIds] = createSignal<string[]>([]);
    const [selectedWireIds, setSelectedWireIds] = createSignal<string[]>([wire]);
    const ctx = leftRailCtx({
      compactShell: () => true,
      leftPanel: () => "layers",
      components: () => listComponents(binding),
      wires: () => listWires(binding),
      selectedIds,
      selectedWireIds,
      setSelectedIds,
      setSelectedWireIds,
      ownershipState: () => ({ modules: {} }),
      ownershipFrontierSnap: () => ({ owned: 0, borrowed: 0, total: 0 }),
    });
    rendered = renderSolid(() => <StudioLeftRailSection ctx={ctx as never} />);
    let updates = 0;
    binding.doc.on("update", () => updates++);
    const part = (id: string) =>
      rendered!.container.querySelector<HTMLElement>(`[data-object-component="${id}"]`)!;
    expect(
      rendered.container
        .querySelector(`[data-object-net="${wire}"]`)
        ?.getAttribute("aria-selected"),
    ).toBe("true");
    part(first).click();
    expect(selectedIds()).toEqual([first]);
    expect(selectedWireIds()).toEqual([]);
    expect(
      rendered.container
        .querySelector(`[data-object-net="${wire}"]`)
        ?.getAttribute("aria-selected"),
    ).toBe("false");
    part(second).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", shiftKey: true, bubbles: true }),
    );
    expect(selectedIds()).toEqual([first, second]);
    expect(selectedWireIds()).toEqual([]);
    part(first).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", shiftKey: true, bubbles: true }),
    );
    expect(selectedIds()).toEqual([second]);
    expect(part(second).getAttribute("aria-selected")).toBe("true");
    expect(updates).toBe(0);
    binding.doc.destroy();
  });

  it.each(["en", "pt-BR"] as const)(
    "passes the live reusable-chip library and honest unavailable state through Layers (%s)",
    (locale) => {
      const child = createCircuitDoc(createCircuitId());
      placeComponent(child, "C-INPUT", { x: 0, y: 0 }, { label: "A" });
      placeComponent(child, "C-INPUT", { x: 0, y: 40 }, { label: "B" });
      placeComponent(child, "C-OUTPUT", { x: 80, y: 0 }, { label: "Y" });
      const binding = createCircuitDoc(createCircuitId());
      const chip = placeComponent(
        binding,
        "C-SUBCIRCUIT",
        { x: 100, y: 100 },
        {
          label: "Adder",
          refCircuitId: child.circuitId,
        },
      );
      addWire(
        binding,
        [
          { x: 0, y: 0 },
          { x: 40, y: 40 },
        ],
        { end: { componentId: chip, pinId: "a" } },
      );
      const [library, setLibrary] = createSignal<GeometryCircuitLibrary>({});
      const ctx = leftRailCtx({
        leftPanel: () => "layers",
        localeId: () => locale,
        components: () => listComponents(binding),
        wires: () => listWires(binding),
        selectedIds: () => [chip],
        circuitLibrary: library,
        circuitLayers: () => listLayers(binding),
        activeLayerId: () => "L0",
        ownershipState: () => ({ modules: {} }),
        ownershipFrontierSnap: () => ({ owned: 0, borrowed: 0, total: 0 }),
      });
      rendered = renderSolid(() => <StudioLeftRailSection ctx={ctx as never} />);
      const row = rendered.container.querySelector<HTMLElement>(
        `[data-object-component="${chip}"]`,
      )!;
      const unavailable = locale === "en" ? "Interface unavailable" : "Interface indisponível";
      expect(row.querySelector(`[aria-label="${unavailable}"]`)?.textContent).toBe("-");
      expect(
        rendered.container.querySelector("[data-object-tree-announcement]")?.textContent,
      ).toContain(unavailable.toLowerCase());
      row.focus();
      row.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      expect(rendered.container.querySelector(`[data-object-pin="${chip}.a"]`)).toBeNull();
      setLibrary({ [child.circuitId]: { components: listComponents(child) } });
      expect(
        ["a", "b", "y"].map((id) => {
          const cells = rendered!.container
            .querySelector(`[data-object-pin="${chip}.${id}"]`)!
            .querySelectorAll('[role="gridcell"]');
          return [cells[0]?.textContent, cells[1]?.textContent];
        }),
      ).toEqual([
        ["A", locale === "en" ? "input" : "entrada"],
        ["B", locale === "en" ? "input" : "entrada"],
        ["Y", locale === "en" ? "output" : "saída"],
      ]);
      const loadedRow = rendered.container.querySelector(`[data-object-component="${chip}"]`)!;
      expect(loadedRow.querySelectorAll('[role="gridcell"]')[2]?.textContent).toBe("1");
      expect(loadedRow.querySelector(`[aria-label="${unavailable}"]`)).toBeNull();
      expect(
        rendered.container.querySelector("[data-object-tree-announcement]")?.textContent,
      ).toContain(locale === "en" ? "1 connected pins" : "1 pinos conectados");
      expect(document.activeElement?.getAttribute("data-object-component")).toBe(chip);
      binding.doc.destroy();
      child.doc.destroy();
    },
  );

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

  it("routes Redo through the same permission-aware history action as Undo", () => {
    const ctx = topBarCtx({ canRedo: () => true });
    rendered = renderSolid(() => (
      <Router>
        <Route path="/" component={() => <StudioTopBarSection ctx={ctx as never} />} />
      </Router>
    ));
    (rendered.container.querySelector("[data-redo]") as HTMLButtonElement).click();
    expect(ctx.performHistory).toHaveBeenCalledWith(true);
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
