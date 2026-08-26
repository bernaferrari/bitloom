import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { t } from "../lib/i18n";
import { MISSIONS } from "../lib/missions";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { CanvasMetricsHud } from "./CanvasMetricsHud";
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
  it("routes dock tools, simulation controls, menu, and zoom", () => {
    const onToolChange = vi.fn();
    const onRun = vi.fn();
    const onTimedSimulationChange = vi.fn();
    const onZoom = vi.fn();
    rendered = renderSolid(() => (
      <CanvasToolDock
        locale="en"
        tool="select"
        commentMode={false}
        timedSimulation={false}
        showValues={false}
        moreOpen
        zoomLabel="100%"
        onToolChange={onToolChange}
        onCommentModeChange={vi.fn()}
        onRun={onRun}
        onTimedSimulationChange={onTimedSimulationChange}
        onShowValuesChange={vi.fn()}
        onOpenDebugger={vi.fn()}
        onMoreOpenChange={vi.fn()}
        onOpenParts={vi.fn()}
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
    (rendered.container.querySelector("[data-dock-timed]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-zoom-in]") as HTMLButtonElement).click();
    expect(onToolChange).toHaveBeenCalledWith("wire");
    expect(onRun).toHaveBeenCalledOnce();
    expect(onTimedSimulationChange).toHaveBeenCalledWith(true);
    expect(onZoom).toHaveBeenCalledWith(1);
  });

  it("gives every icon-only dock control a localized aria-label", () => {
    rendered = renderSolid(() => (
      <CanvasToolDock
        locale="en"
        tool="select"
        commentMode={false}
        timedSimulation={false}
        showValues={false}
        moreOpen={false}
        zoomLabel="100%"
        onToolChange={vi.fn()}
        onCommentModeChange={vi.fn()}
        onRun={vi.fn()}
        onTimedSimulationChange={vi.fn()}
        onShowValuesChange={vi.fn()}
        onOpenDebugger={vi.fn()}
        onMoreOpenChange={vi.fn()}
        onOpenParts={vi.fn()}
        onOpenInspector={vi.fn()}
        onToggleIconParts={vi.fn()}
        onToggleGrid={vi.fn()}
        onFrameSelection={vi.fn()}
        onZoom={vi.fn()}
        onResetZoom={vi.fn()}
      />
    ));
    const iconOnly = rendered.container.querySelectorAll<HTMLButtonElement>(
      "[data-canvas-tool-dock] [data-dock-tool], [data-canvas-tool-dock] [data-dock-comment], [data-canvas-tool-dock] [data-dock-run], [data-canvas-tool-dock] [data-dock-timed], [data-canvas-tool-dock] [data-show-values-toggle], [data-canvas-tool-dock] [data-dock-debug], [data-canvas-tool-dock] [data-dock-more]",
    );
    expect(iconOnly.length).toBeGreaterThanOrEqual(10);
    expect([...iconOnly].every((button) => button.getAttribute("aria-label")?.trim())).toBe(true);
    expect(
      rendered.container.querySelector('[data-dock-tool="wire"]')?.getAttribute("aria-label"),
    ).toBe(t("dock.wireAria", "en"));
  });

  it("routes selection and top command menus", () => {
    const onDelete = vi.fn();
    const onCommand = vi.fn();
    rendered = renderSolid(() => (
      <>
        <SelectionToolbar
          visible
          locale="en"
          position={{ left: "20px", top: "30px" }}
          selectedCount={2}
          inputSelected
          onDuplicate={vi.fn()}
          onFlipInput={vi.fn()}
          onDelete={onDelete}
          onRotate={vi.fn()}
          onGroup={vi.fn()}
          onAlignLeft={vi.fn()}
          onBringFront={vi.fn()}
        />
        <MoreCommandMenu open locale="en" aiEnabled onOpenChange={vi.fn()} onCommand={onCommand} />
      </>
    ));
    (rendered.container.querySelector(".cs-sel-danger") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-menu-settings]") as HTMLButtonElement).click();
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
          moreOpen={dockOpen()}
          zoomLabel="100%"
          onToolChange={vi.fn()}
          onCommentModeChange={vi.fn()}
          onRun={vi.fn()}
          onTimedSimulationChange={vi.fn()}
          onShowValuesChange={vi.fn()}
          onOpenDebugger={vi.fn()}
          onMoreOpenChange={setDockOpen}
          onOpenParts={vi.fn()}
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
    const dockMenu = rendered.container.querySelector("#canvas-tool-dock-more-menu") as HTMLElement;
    const dockItems = [...dockMenu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(document.activeElement).toBe(dockItems[0]);
    expect(dockItems.map((item) => item.tabIndex)).toEqual([0, -1, -1, -1, -1]);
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
    const topMenu = rendered.container.querySelector("#studio-more-command-menu") as HTMLElement;
    const topItems = [...topMenu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(document.activeElement).toBe(topItems[0]);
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
        completed={false}
        predictionLocked={false}
        checkPassed={false}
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
    expect(missionRegion.querySelector("[data-mission-coach]")).not.toBeNull();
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
