import { createCircuitDoc, listComponents, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { InspectorPropertiesPanel } from "./InspectorPropertiesPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("InspectorPropertiesPanel", () => {
  it("routes component field, movement, lock, and code actions", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-INPUT", { x: 10, y: 20 });
    const component = listComponents(binding)[0]!;
    const onLabelChange = vi.fn();
    const onMove = vi.fn();
    const onLockChange = vi.fn();
    const onToggleInput = vi.fn();
    const onOpenCode = vi.fn();
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel
        locale="en"
        selected={component}
        selectedCount={1}
        components={[component]}
        wireCount={0}
        simRunning={false}
        probes={[]}
        implementationLevel="gate"
        inputDrives={{ [component.id]: "0" }}
        packedInputDrives={{}}
        onOpenSupport={vi.fn()}
        onSelectComponent={vi.fn()}
        onOpenQuest={vi.fn()}
        onAlign={vi.fn()}
        onDistribute={vi.fn()}
        onGroup={vi.fn()}
        onUngroup={vi.fn()}
        onRotate={vi.fn()}
        onFlip={vi.fn()}
        onSnapToGrid={vi.fn()}
        onBringToFront={vi.fn()}
        onSendToBack={vi.fn()}
        onLabelChange={onLabelChange}
        onVariantChange={vi.fn()}
        onMove={onMove}
        onImplementationLevelChange={vi.fn()}
        onElaboratePlace={vi.fn()}
        onMinispecPlace={vi.fn()}
        onCodeToCircuit={vi.fn()}
        onAluBitPlace={vi.fn()}
        onLockChange={onLockChange}
        onToggleInput={onToggleInput}
        onPackedInputChange={vi.fn()}
        onCodeChange={vi.fn()}
        onOpenSubcircuit={vi.fn()}
        onOpenCode={onOpenCode}
      />
    ));

    const label = rendered.container.querySelector("[data-props-label]") as HTMLInputElement;
    label.value = "Clock enable";
    label.dispatchEvent(new InputEvent("input", { bubbles: true }));
    const x = rendered.container.querySelector('[aria-label="X"]') as HTMLInputElement;
    x.value = "42";
    x.dispatchEvent(new Event("change", { bubbles: true }));
    (rendered.container.querySelector("[data-props-lock]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-props-toggle-input]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-props-open-code]") as HTMLButtonElement).click();

    expect(onLabelChange).toHaveBeenCalledWith(component.id, "Clock enable");
    expect(onMove).toHaveBeenCalledWith(component.id, { x: 42, y: 20 });
    expect(onLockChange).toHaveBeenCalledWith(component.id, true);
    expect(onToggleInput).toHaveBeenCalledWith(component.id);
    expect(onOpenCode).toHaveBeenCalledOnce();
  });
});
