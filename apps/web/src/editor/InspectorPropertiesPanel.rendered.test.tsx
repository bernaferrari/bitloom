import { createCircuitDoc, listComponents, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { createSignal } from "solid-js";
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
    placeComponent(binding, "C-INPUT", { x: 10.5, y: 20.25 });
    const component = listComponents(binding)[0]!;
    const [locked, setLocked] = createSignal(false);
    const [typeId, setTypeId] = createSignal("C-INPUT");
    const onLabelChange = vi.fn();
    const onMove = vi.fn();
    const onLockChange = vi.fn();
    const onToggleInput = vi.fn();
    const onOpenCode = vi.fn();
    const onMemoryContentsChange = vi.fn();
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel
        locale="en"
        selected={{ ...component, typeId: typeId(), locked: locked() }}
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
        onMemoryContentsChange={onMemoryContentsChange}
        onOpenSubcircuit={vi.fn()}
        onOpenCode={onOpenCode}
      />
    ));

    const label = rendered.container.querySelector("[data-props-label]") as HTMLInputElement;
    label.value = "Clock enable";
    label.dispatchEvent(new InputEvent("input", { bubbles: true }));
    label.dispatchEvent(new Event("blur", { bubbles: true }));
    const x = rendered.container.querySelector('[data-coordinate="X"]') as HTMLInputElement;
    expect(x.getAttribute("aria-label")).toContain("X");
    expect(x.value).toBe("10.5");
    x.value = "";
    x.dispatchEvent(new Event("change", { bubbles: true }));
    expect(onMove).not.toHaveBeenCalled();
    expect(x.value).toBe("10.5");
    x.value = "99";
    x.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(x.value).toBe("10.5");
    expect(onMove).not.toHaveBeenCalled();
    x.value = "42.75";
    x.dispatchEvent(new Event("change", { bubbles: true }));
    (rendered.container.querySelector("[data-props-lock]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-props-toggle-input]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-props-open-code]") as HTMLButtonElement).click();

    expect(onLabelChange).toHaveBeenCalledWith(component.id, "Clock enable");
    expect(onMove).toHaveBeenCalledWith(component.id, { x: 42.75, y: 20.25 });
    expect(onLockChange).toHaveBeenCalledWith(component.id, true);
    expect(onToggleInput).toHaveBeenCalledWith(component.id);
    expect(onOpenCode).toHaveBeenCalledOnce();
    setLocked(true);
    expect(x.disabled).toBe(true);
    expect(
      (rendered.container.querySelector('[data-coordinate="Y"]') as HTMLInputElement).disabled,
    ).toBe(true);
    x.value = "0";
    x.dispatchEvent(new Event("change", { bubbles: true }));
    expect(onMove).toHaveBeenCalledOnce();
    expect(rendered.container.querySelector("[data-memory-contents]")).toBeNull();
    setTypeId("C-RAM8");
    setLocked(false);
    const memory = rendered.container.querySelector("[data-memory-editor]") as HTMLTextAreaElement;
    expect(memory.value).toContain("7: 0");
    memory.value = "0: 1\n7: 1";
    memory.dispatchEvent(new InputEvent("input", { bubbles: true }));
    (rendered.container.querySelector("[data-memory-apply]") as HTMLButtonElement).click();
    expect(onMemoryContentsChange).toHaveBeenCalledWith(component.id, "10000001");
  });
});
