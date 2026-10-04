import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { uiText as t } from "../lib/i18n";
import { MISSIONS } from "../lib/missions";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { CanvasMetricsHud } from "./CanvasMetricsHud";
import { CanvasLensBar } from "./CanvasLensBar";
import { resolveEscapeAction } from "./studioWindowKeys";
import { CanvasMissionOverlay } from "./CanvasMissionOverlay";
import { CanvasToolDock } from "./CanvasToolDock";
import { MissionGlossary, PathHandoff } from "./CurriculumContextPanels";
import { MoreCommandMenu, SelectionContextMenu, SelectionToolbar } from "./EditorCommandMenus";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("canvas chrome", () => {
  it("keeps lens navigation and Escape local to the disclosure", () => {
    rendered = renderSolid(() => (
      <CanvasLensBar locale="en" vizLens="logic" onVizLensChange={vi.fn()} onAskWhy={vi.fn()} />
    ));
    const details = rendered.container.querySelector("details")!;
    const summary = details.querySelector("summary")!;
    summary.focus();
    summary.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(details.open).toBe(true);
    expect(document.activeElement).toBe(details.querySelector("[data-ask-why]"));
    expect(
      resolveEscapeAction({
        key: "Escape",
        target: document.activeElement,
        settingsOpen: false,
        moreOpen: false,
        paused: false,
      }),
    ).toBe("ignore");
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(summary);
  });
  it("routes dock tools, simulation controls, menu, and zoom", () => {
    const onToolChange = vi.fn();
    const onRun = vi.fn();
    const onTimedSimulationChange = vi.fn();
    const onPartsOpenChange = vi.fn();
    const onZoom = vi.fn();
    rendered = renderSolid(() => (
      <CanvasToolDock
        locale="en"
        tool="select"
        commentMode={false}
        timedSimulation={false}
        showValues={false}
        debugOpen={false}
        partsOpen={false}
        moreOpen
        zoomLabel="100%"
        onToolChange={onToolChange}
        onCommentModeChange={vi.fn()}
        onRun={onRun}
        onTimedSimulationChange={onTimedSimulationChange}
        onShowValuesChange={vi.fn()}
        onOpenDebugger={vi.fn()}
        onMoreOpenChange={vi.fn()}
        onPartsOpenChange={onPartsOpenChange}
        onOpenInspector={vi.fn()}
        onToggleIconParts={vi.fn()}
        onToggleGrid={vi.fn()}
        onFrameSelection={vi.fn()}
        onZoom={onZoom}
        onResetZoom={vi.fn()}
      />
    ));
    (rendered.container.querySelector('[data-dock-tool="wire"]') as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-dock-run]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-dock-open-parts]") as HTMLButtonElement).click();
    (document.querySelector("[data-dock-timed]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-zoom-in]") as HTMLButtonElement).click();
    expect(onToolChange).toHaveBeenCalledWith("wire");
    expect(onRun).toHaveBeenCalledOnce();
    expect(onPartsOpenChange).toHaveBeenCalledWith(true);
    expect(onTimedSimulationChange).toHaveBeenCalledWith(true);
    expect(onZoom).toHaveBeenCalledWith(1);
    expect(rendered.container.querySelector("[data-zoom-reset]")?.getAttribute("aria-label")).toBe(
      t("chrome.resetZoom", "en"),
    );
    expect(
      rendered.container.querySelector("[data-zoom-reset]")?.getAttribute("aria-keyshortcuts"),
    ).toBe("0");
    expect(rendered.container.querySelector("[data-canvas-controls]")?.getAttribute("role")).toBe(
      "group",
    );
  });

  it("keeps a labeled novice path visible and gives every dock control an aria-label", () => {
    rendered = renderSolid(() => (
      <CanvasToolDock
        locale="en"
        tool="select"
        commentMode={false}
        timedSimulation={false}
        showValues={false}
        debugOpen={false}
        partsOpen={false}
        moreOpen={false}
        zoomLabel="100%"
        onToolChange={vi.fn()}
        onCommentModeChange={vi.fn()}
        onRun={vi.fn()}
        onTimedSimulationChange={vi.fn()}
        onShowValuesChange={vi.fn()}
        onOpenDebugger={vi.fn()}
        onMoreOpenChange={vi.fn()}
        onPartsOpenChange={vi.fn()}
        onOpenInspector={vi.fn()}
        onToggleIconParts={vi.fn()}
        onToggleGrid={vi.fn()}
        onFrameSelection={vi.fn()}
        onZoom={vi.fn()}
        onResetZoom={vi.fn()}
      />
    ));
    const controls = rendered.container.querySelectorAll<HTMLButtonElement>(
      "[data-canvas-tool-dock] button:not(.cs-dock-edge-action)",
    );
    expect(controls).toHaveLength(6);
    expect([...controls].every((button) => button.getAttribute("aria-label")?.trim())).toBe(true);
    expect(rendered.container.querySelector("[data-dock-open-parts]")?.textContent).toContain(
      t("hud.parts", "en"),
    );
    expect(rendered.container.querySelector('[data-dock-tool="wire"]')?.textContent).toContain(
      t("dock.wire", "en"),
    );
    expect(rendered.container.querySelector("[data-dock-run]")?.textContent).toContain(
      t("dock.run", "en"),
    );
    expect(rendered.container.querySelector("[data-dock-comment]")).toBeNull();
    expect(rendered.container.querySelector("[data-dock-timed]")).toBeNull();
    expect(rendered.container.querySelector("[data-show-values-toggle]")).toBeNull();
    expect(rendered.container.querySelector("[data-dock-debug]")).toBeNull();
    expect(
      rendered.container.querySelector('[data-dock-tool="wire"]')?.getAttribute("aria-label"),
    ).toBe(t("dock.wire", "en"));
  });

  it("makes active tools explicit and only surfaces Place while it is in context", async () => {
    const [tool, setTool] = createSignal("wire");
    rendered = renderSolid(() => (
      <CanvasToolDock
        locale="en"
        tool={tool()}
        commentMode={false}
        timedSimulation={false}
        showValues={false}
        debugOpen={false}
        partsOpen={false}
        moreOpen={false}
        zoomLabel="100%"
        onToolChange={vi.fn()}
        onCommentModeChange={vi.fn()}
        onRun={vi.fn()}
        onTimedSimulationChange={vi.fn()}
        onShowValuesChange={vi.fn()}
        onOpenDebugger={vi.fn()}
        onMoreOpenChange={vi.fn()}
        onPartsOpenChange={vi.fn()}
        onOpenInspector={vi.fn()}
        onToggleIconParts={vi.fn()}
        onToggleGrid={vi.fn()}
        onFrameSelection={vi.fn()}
        onZoom={vi.fn()}
        onResetZoom={vi.fn()}
      />
    ));

    const wire = rendered.container.querySelector('[data-dock-tool="wire"]') as HTMLButtonElement;
    expect(wire.dataset.active).toBe("true");
    expect(wire.getAttribute("aria-pressed")).toBe("true");
    expect(wire.getAttribute("aria-keyshortcuts")).toBe("W");
    expect(wire.title).toBe("Wire (W)");
    expect(rendered.container.querySelector('[data-dock-tool="place"]')).toBeNull();

    setTool("place");
    await Promise.resolve();
    const place = rendered.container.querySelector('[data-dock-tool="place"]') as HTMLButtonElement;
    expect(place.dataset.active).toBe("true");
    expect(place.getAttribute("aria-keyshortcuts")).toBe("Q");
    expect(place.title).toBe("Place (Q)");
  });

  it("keeps active advanced modes in reach without crowding the default dock", () => {
    rendered = renderSolid(() => (
      <CanvasToolDock
        locale="en"
        tool="select"
        commentMode
        timedSimulation
        showValues
        debugOpen
        partsOpen
        moreOpen={false}
        zoomLabel="100%"
        onToolChange={vi.fn()}
        onCommentModeChange={vi.fn()}
        onRun={vi.fn()}
        onTimedSimulationChange={vi.fn()}
        onShowValuesChange={vi.fn()}
        onOpenDebugger={vi.fn()}
        onMoreOpenChange={vi.fn()}
        onPartsOpenChange={vi.fn()}
        onOpenInspector={vi.fn()}
        onToggleIconParts={vi.fn()}
        onToggleGrid={vi.fn()}
        onFrameSelection={vi.fn()}
        onZoom={vi.fn()}
        onResetZoom={vi.fn()}
      />
    ));

    for (const selector of [
      "[data-dock-comment]",
      "[data-dock-timed]",
      "[data-show-values-toggle]",
      "[data-dock-debug]",
    ]) {
      expect(rendered.container.querySelector(selector)?.getAttribute("aria-pressed")).toBe("true");
    }
    expect(
      rendered.container.querySelector("[data-dock-open-parts]")?.getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("routes selection and top command menus", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onMakeChip = vi.fn();
    const onCommand = vi.fn();
    rendered = renderSolid(() => (
      <>
        <SelectionToolbar
          visible
          locale="en"
          position={{ left: "20px", top: "30px", placement: "above" }}
          selectedCount={2}
          inputSelected
          canMutate
          onEdit={onEdit}
          onDuplicate={vi.fn()}
          onFlipInput={vi.fn()}
          onDelete={onDelete}
          onRotate={vi.fn()}
          onMakeChip={onMakeChip}
        />
        <MoreCommandMenu open locale="en" aiEnabled onOpenChange={vi.fn()} onCommand={onCommand} />
      </>
    ));
    (
      rendered.container.querySelector('[data-selection-action="edit"]') as HTMLButtonElement
    ).click();
    (
      rendered.container.querySelector('[data-selection-action="make-chip"]') as HTMLButtonElement
    ).click();
    (rendered.container.querySelector(".cs-sel-danger") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-menu-settings]") as HTMLButtonElement).click();
    expect(onEdit).toHaveBeenCalledOnce();
    expect(onMakeChip).toHaveBeenCalledOnce();
    expect(onDelete).toHaveBeenCalledOnce();
    expect(onCommand).toHaveBeenCalledWith("settings");
  });

  it("keyboard-navigates contextual selection actions", async () => {
    const onFrame = vi.fn();
    const onClose = vi.fn();
    rendered = renderSolid(() => (
      <SelectionContextMenu
        open
        locale="en"
        position={{ x: 20, y: 30 }}
        selectedCount={3}
        selectedWireCount={1}
        isMac={false}
        canEnterModule
        onClose={onClose}
        onCopy={vi.fn()}
        onCut={vi.fn()}
        onDuplicate={vi.fn()}
        onDelete={vi.fn()}
        onFrame={onFrame}
        onEnterModule={vi.fn()}
        onAlign={vi.fn()}
        onDistribute={vi.fn()}
        onAddJunction={vi.fn()}
      />
    ));
    await Promise.resolve();
    const menu = rendered.container.querySelector("[role=menu]") as HTMLElement;
    expect(document.activeElement?.textContent).toContain("Copy");
    expect(menu.textContent).toContain("Ctrl+C");
    for (let index = 0; index < 3; index += 1)
      menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement?.textContent).toContain("Zoom to selection");
    (document.activeElement as HTMLButtonElement).click();
    expect(onFrame).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("reactively opens selection actions from an initially closed canvas menu", async () => {
    const [open, setOpen] = createSignal(false);
    const [position, setPosition] = createSignal<{ x: number; y: number } | null>(null);
    const onClose = vi.fn(() => {
      setOpen(false);
      setPosition(null);
    });
    rendered = renderSolid(() => (
      <SelectionContextMenu
        open={open()}
        locale="en"
        position={position()}
        selectedCount={4}
        selectedWireCount={0}
        isMac={false}
        canEnterModule={false}
        onClose={onClose}
        onCopy={vi.fn()}
        onCut={vi.fn()}
        onDuplicate={vi.fn()}
        onDelete={vi.fn()}
        onFrame={vi.fn()}
        onEnterModule={vi.fn()}
        onAlign={vi.fn()}
        onDistribute={vi.fn()}
        onAddJunction={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-selection-context-menu]")).toBeNull();

    setPosition({ x: 120, y: 180 });
    setOpen(true);
    await Promise.resolve();

    const menu = rendered.container.querySelector("[data-selection-context-menu]") as HTMLElement;
    expect(menu.style.getPropertyValue("--menu-left")).toBe("120px");
    expect(menu.querySelector('[role="menuitem"]')?.textContent).toContain("Copy");
    expect(menu.textContent).toContain("Align left");
    expect(menu.textContent).toContain("Distribute horizontally");
    expect(document.activeElement).toBe(menu.querySelector('[role="menuitem"]'));
  });

  it("uses roving focus and restores both More menu triggers", async () => {
    const [dockOpen, setDockOpen] = createSignal(false);
    const [topOpen, setTopOpen] = createSignal(false);
    rendered = renderSolid(() => (
      <>
        <CanvasToolDock
          locale="en"
          tool="select"
          commentMode={false}
          timedSimulation={false}
          showValues={false}
          debugOpen={false}
          partsOpen={false}
          moreOpen={dockOpen()}
          zoomLabel="100%"
          onToolChange={vi.fn()}
          onCommentModeChange={vi.fn()}
          onRun={vi.fn()}
          onTimedSimulationChange={vi.fn()}
          onShowValuesChange={vi.fn()}
          onOpenDebugger={vi.fn()}
          onMoreOpenChange={setDockOpen}
          onPartsOpenChange={vi.fn()}
          onOpenInspector={vi.fn()}
          onToggleIconParts={vi.fn()}
          onToggleGrid={vi.fn()}
          onFrameSelection={vi.fn()}
          onZoom={vi.fn()}
          onResetZoom={vi.fn()}
        />
        <div class="relative">
          <button type="button" data-top-more onClick={() => setTopOpen(!topOpen())}>
            More
          </button>
          <MoreCommandMenu
            open={topOpen()}
            locale="en"
            aiEnabled
            onOpenChange={setTopOpen}
            onCommand={vi.fn()}
          />
        </div>
      </>
    ));

    const dockTrigger = rendered.container.querySelector("[data-dock-more]") as HTMLButtonElement;
    dockTrigger.click();
    await Promise.resolve();
    const dockMenu = document.querySelector("#canvas-tool-dock-more-menu") as HTMLElement;
    const dockItems = [...dockMenu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(document.activeElement).toBe(dockItems[0]);
    expect(dockMenu.textContent).not.toMatch(/Living Device|Law:/i);
    expect(dockItems).toHaveLength(9);
    expect(dockItems.map((item) => item.tabIndex)).toEqual([0, -1, -1, -1, -1, -1, -1, -1, -1]);
    dockMenu.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(document.activeElement).toBe(dockItems.at(-1));
    dockMenu.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(document.activeElement).toBe(dockItems[0]);
    dockMenu.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    expect(dockOpen()).toBe(false);
    expect(document.activeElement).toBe(dockTrigger);

    const topTrigger = rendered.container.querySelector("[data-top-more]") as HTMLButtonElement;
    topTrigger.click();
    await Promise.resolve();
    const topMenu = document.querySelector("#studio-more-command-menu") as HTMLElement;
    const topItems = [...topMenu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(document.activeElement).toBe(topItems[0]);
    expect(topMenu.textContent).not.toMatch(/Living Device|Law:|the board/i);
    topMenu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(topItems[1]);
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await Promise.resolve();
    expect(topOpen()).toBe(false);
  });

  it("routes curriculum path and glossary interactions", () => {
    const onChoosePath = vi.fn();
    const onToggleTerm = vi.fn();
    rendered = renderSolid(() => (
      <>
        <PathHandoff
          visible
          locale="en"
          examPassed={false}
          onOpenSupport={vi.fn()}
          onTakeExam={vi.fn()}
          onChoosePath={onChoosePath}
        />
        <MissionGlossary
          locale="en"
          terms={[{ term: "mux", def: "route", example: "Y=S?B:A" }]}
          focused={null}
          onOpenSupport={vi.fn()}
          onToggleTerm={onToggleTerm}
        />
      </>
    ));
    (
      rendered.container.querySelector('[data-path-pick="logic_only"]') as HTMLButtonElement
    ).click();
    (rendered.container.querySelector('[data-glossary-term="mux"]') as HTMLButtonElement).click();
    expect(onChoosePath).toHaveBeenCalledWith("logic_only");
    expect(onToggleTerm).toHaveBeenCalledWith({ term: "mux", def: "route", example: "Y=S?B:A" });
  });

  it("routes mission, lens, and Why actions", () => {
    const mission = MISSIONS[0]!;
    const onOpenMission = vi.fn();
    const onVizLensChange = vi.fn();
    const onAskWhy = vi.fn();
    rendered = renderSolid(() => (
      <CanvasMissionOverlay
        locale="en"
        mission={mission}
        completed
        predictionLocked={false}
        checkPassed={false}
        testStructureAvailable
        primaryInstructionVisible={false}
        vizLens="logic"
        activeLayerId="L0"
        layers={[{ id: "L0", name: "Logic", visible: true, z: 0 }]}
        onOpenMission={onOpenMission}
        onNextMission={vi.fn()}
        onTestStructure={vi.fn()}
        onVizLensChange={onVizLensChange}
        onAskWhy={onAskWhy}
      />
    ));
    (rendered.container.querySelector(".cs-mission-pin button") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-viz-lens]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-ask-why]") as HTMLButtonElement).click();
    expect(onOpenMission).toHaveBeenCalledOnce();
    expect(onVizLensChange).toHaveBeenCalledOnce();
    expect(onAskWhy).toHaveBeenCalledOnce();
    const missionRegion = rendered.container.querySelector(
      '[data-board-overlay-region="mission"]',
    ) as HTMLElement;
    const metaRegion = rendered.container.querySelector(
      '[data-board-overlay-region="canvas-meta"]',
    ) as HTMLElement;
    expect(missionRegion.querySelector(".cs-mission-pin")).not.toBeNull();
    expect(missionRegion.querySelector("[data-mission-coach]")).toBeNull();
    expect(missionRegion.querySelector("[style*='top']")).toBeNull();
    expect(metaRegion.querySelector("[data-active-floor]")).not.toBeNull();
  });

  it("renders CPI, limits, and mission results", () => {
    rendered = renderSolid(() => (
      <CanvasMetricsHud
        locale="en"
        cpi={{ cpi: 1.5, ipc: 0.67, stalls: 2 }}
        liveCpi
        budget={{ parts: 4, gates: 5, wires: 3, area: 9, delay: 2 }}
        limits={{ maxGates: 4 }}
        check={{ ok: false, budgetFail: true, passed: 2, total: 3 }}
        empty={false}
        timedSimulation={false}
        simulationTimePs={0}
      />
    ));
    expect(rendered.container.querySelector("[data-cpi-hud]")?.textContent).toContain("CPI 1.5");
    expect(rendered.container.querySelector("[data-budget-strip]")?.getAttribute("data-over")).toBe(
      "true",
    );
  });
});
