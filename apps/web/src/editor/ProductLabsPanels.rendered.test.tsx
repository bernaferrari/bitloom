import { afterEach, describe, expect, it, vi } from "vitest";
import { loadResearchProgress } from "../lib/researchTreeMulti";
import { loadUnlocks, UNLOCKS } from "../lib/unlocks";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ArchitecturePanel, ResearchPanel } from "./ProductLabsPanels";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  localStorage.clear();
});

describe("Product lab panels", () => {
  it("routes research and crystallization actions", () => {
    const onOpenSupport = vi.fn();
    const onCrystallize = vi.fn();
    const onResearch = vi.fn();
    rendered = renderSolid(() => (
      <ResearchPanel
        locale="en"
        unlocks={loadUnlocks()}
        research={loadResearchProgress()}
        onOpenSupport={onOpenSupport}
        onCrystallize={onCrystallize}
        onResearch={onResearch}
      />
    ));

    const crystallize = rendered.container.querySelector(
      `[data-crystallize="${UNLOCKS[0]!.id}"]`,
    ) as HTMLButtonElement | null;
    crystallize?.click();
    const availableResearch = rendered.container.querySelector<HTMLButtonElement>(
      "[data-research-do]:not(:disabled)",
    );
    availableResearch?.click();
    (rendered.container.querySelector("[data-research-support-faq]") as HTMLButtonElement).click();

    if (crystallize) expect(onCrystallize).toHaveBeenCalledWith(UNLOCKS[0]!.id);
    if (availableResearch)
      expect(onResearch).toHaveBeenCalledWith(availableResearch.dataset.researchDo);
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });

  it("routes architecture selection, FSM, factory, and export actions", () => {
    const onIsaFamilyChange = vi.fn();
    const onPlaceFsm = vi.fn();
    const onExportFsmBluespec = vi.fn();
    const onExportNetlistBluespec = vi.fn();
    const onExportVerilog = vi.fn();
    rendered = renderSolid(() => (
      <ArchitecturePanel
        locale="en"
        isaFamily="riscv"
        onOpenSupport={vi.fn()}
        onIsaFamilyChange={onIsaFamilyChange}
        onPlaceFsm={onPlaceFsm}
        onExportFsmBluespec={onExportFsmBluespec}
        onCoreMetrics={vi.fn()}
        onCorePass={vi.fn()}
        onPlaceCpuFactory={vi.fn()}
        onExportNetlistBluespec={onExportNetlistBluespec}
        onExportVerilog={onExportVerilog}
      />
    ));

    (rendered.container.querySelector('[data-arch-isa-id="arm"]') as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-arch-fsm-traffic]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-arch-fsm-bluespec]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-arch-export-bluespec]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-arch-export-verilog]") as HTMLButtonElement).click();

    expect(onIsaFamilyChange).toHaveBeenCalledWith("arm");
    expect(onPlaceFsm).toHaveBeenCalledWith("traffic");
    expect(onExportFsmBluespec).toHaveBeenCalledOnce();
    expect(onExportNetlistBluespec).toHaveBeenCalledOnce();
    expect(onExportVerilog).toHaveBeenCalledOnce();
  });
});
