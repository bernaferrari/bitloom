import {
  createCircuitDoc,
  listComponents,
  placeComponent,
  type CircuitLayer,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadAchievements } from "../lib/achievements";
import { loadOwnership, POCKET_MODULES } from "../lib/ownership";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { LayersPanel } from "./LayersPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  localStorage.clear();
});

describe("LayersPanel", () => {
  it("routes layer, component, module, and support interactions", () => {
    const binding = createCircuitDoc(createCircuitId());
    const componentId = placeComponent(binding, "C-AND", { x: 10, y: 20 });
    const components = listComponents(binding);
    const layers: CircuitLayer[] = [
      { id: "L0", name: "Logic", visible: true, color: "#38bdf8", z: 0 },
    ];
    const onOpenSupport = vi.fn();
    const onGhostOtherLayersChange = vi.fn();
    const onAddLayer = vi.fn();
    const onToggleLayerVisibility = vi.fn();
    const onSelectLayer = vi.fn();
    const onSelectComponent = vi.fn();
    const onPlacePocketModule = vi.fn();
    const onPlaceCpuFactory = vi.fn();
    rendered = renderSolid(() => (
      <LayersPanel
        locale="en"
        layers={layers}
        activeLayerId="L0"
        components={components}
        wires={[]}
        nodeByCompPin={{ [`${componentId}.a`]: "n1" }}
        values={{ n1: "1" }}
        hierarchy={["Main"]}
        selectedIds={[]}
        selectedWireIds={[]}
        ghostOtherLayers={false}
        ownership={loadOwnership()}
        ownershipFrontier={{
          owned: 0,
          borrowed: POCKET_MODULES.length,
          total: POCKET_MODULES.length,
        }}
        achievements={loadAchievements()}
        onOpenSupport={onOpenSupport}
        onGhostOtherLayersChange={onGhostOtherLayersChange}
        onAddLayer={onAddLayer}
        onToggleLayerVisibility={onToggleLayerVisibility}
        onSelectLayer={onSelectLayer}
        onSelectComponent={onSelectComponent}
        onSelectWire={vi.fn()}
        onPlacePocketModule={onPlacePocketModule}
        onPlaceCpuFactory={onPlaceCpuFactory}
      />
    ));

    (rendered.container.querySelector("[data-layers-ghost]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-layers-add]") as HTMLButtonElement).click();
    const visibility = rendered.container.querySelector(
      '[data-layer-visibility="L0"]',
    ) as HTMLButtonElement;
    expect(visibility.getAttribute("aria-pressed")).toBe("true");
    expect(visibility.getAttribute("aria-label")).toContain("Logic");
    expect(visibility.querySelector("svg")).not.toBeNull();
    visibility.click();
    (rendered.container.querySelector('[data-layer-select="L0"]') as HTMLButtonElement).click();
    (
      rendered.container.querySelector(
        `[data-object-component="${componentId}"]`,
      ) as HTMLButtonElement
    ).click();
    (
      rendered.container.querySelector(
        `[data-pocket-module="${POCKET_MODULES[0]!.id}"]`,
      ) as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-place-cpu-factory]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-achievements-support-faq]") as HTMLButtonElement
    ).click();

    expect(onGhostOtherLayersChange).toHaveBeenCalledWith(true);
    expect(onAddLayer).toHaveBeenCalledOnce();
    expect(onToggleLayerVisibility).toHaveBeenCalledWith("L0");
    expect(onSelectLayer).toHaveBeenCalledWith("L0");
    expect(onSelectComponent).toHaveBeenCalledWith(componentId);
    expect(onPlacePocketModule).toHaveBeenCalledWith(POCKET_MODULES[0]!.id);
    expect(onPlaceCpuFactory).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("achievements");
  });
});
