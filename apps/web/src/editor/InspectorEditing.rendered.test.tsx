import {
  createCircuitDoc,
  createUndoStack,
  listComponents,
  LocalAwareness,
  placeComponent,
  setComponentFields,
} from "@signal-foundry/collab";
import type { YComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import {
  InspectorPropertiesPanel,
  type InspectorPropertiesPanelProps,
} from "./InspectorPropertiesPanel";
import { createStudioCollaborationController } from "./collaboration/studioCollaborationController";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

function inspectorProps(
  selected: YComponent,
  overrides: Partial<InspectorPropertiesPanelProps> = {},
): InspectorPropertiesPanelProps {
  return {
    locale: "en",
    selected,
    selectedCount: 1,
    components: [selected],
    wireCount: 0,
    simRunning: false,
    probes: [],
    implementationLevel: "gate",
    inputDrives: {},
    packedInputDrives: {},
    onOpenSupport: vi.fn(),
    onSelectComponent: vi.fn(),
    onOpenQuest: vi.fn(),
    onAlign: vi.fn(),
    onDistribute: vi.fn(),
    onGroup: vi.fn(),
    onUngroup: vi.fn(),
    onRotate: vi.fn(),
    onFlip: vi.fn(),
    onSnapToGrid: vi.fn(),
    onBringToFront: vi.fn(),
    onSendToBack: vi.fn(),
    onLabelChange: vi.fn(),
    onVariantChange: vi.fn(),
    onMove: vi.fn(),
    onImplementationLevelChange: vi.fn(),
    onElaboratePlace: vi.fn(),
    onMinispecPlace: vi.fn(),
    onCodeToCircuit: vi.fn(),
    onAluBitPlace: vi.fn(),
    onLockChange: vi.fn(),
    onToggleInput: vi.fn(),
    onPackedInputChange: vi.fn(),
    onCodeChange: vi.fn(),
    onOpenSubcircuit: vi.fn(),
    onOpenCode: vi.fn(),
    ...overrides,
  };
}

const labelInput = () => rendered!.container.querySelector<HTMLInputElement>("[data-props-label]")!;
function type(input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new InputEvent("input", { bubbles: true }));
}
function press(input: HTMLInputElement, key: string) {
  input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

describe("inspector field editing", () => {
  it("commits a rename once on Enter, cancels Escape, and restores the full name with undo", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 24, y: 48 }, { label: "Enable" });
    const history = createUndoStack(binding);
    const [selected, setSelected] = createSignal(listComponents(binding)[0]!);
    const onLabelChange = vi.fn((id: YComponent["id"], label: string) => {
      setComponentFields(binding, id, { label });
      setSelected(listComponents(binding)[0]!);
    });
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel {...inspectorProps(selected(), { onLabelChange })} />
    ));
    const input = labelInput();
    input.focus();
    type(input, "En");
    type(input, "Enable out");
    type(input, "Enable output");
    expect(onLabelChange).not.toHaveBeenCalled();
    press(input, "Escape");
    expect(input.value).toBe("Enable");
    expect(history.canUndo()).toBe(false);
    input.focus();
    type(input, "Enable output");
    press(input, "Enter");
    expect(onLabelChange).toHaveBeenCalledExactlyOnceWith(selected().id, "Enable output");
    expect(listComponents(binding)[0]?.label).toBe("Enable output");
    history.undo();
    setSelected(listComponents(binding)[0]!);
    expect(input.value).toBe("Enable");
    history.redo();
    setSelected(listComponents(binding)[0]!);
    expect(input.value).toBe("Enable output");
    history.destroy();
    binding.doc.destroy();
  });

  it("commits on blur and never applies an old draft to another selected component", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 0, y: 0 }, { label: "First" });
    placeComponent(binding, "C-NOT", { x: 80, y: 0 }, { label: "Second" });
    const [first, second] = listComponents(binding);
    const [selected, setSelected] = createSignal(first!);
    const onLabelChange = vi.fn();
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel {...inspectorProps(selected(), { onLabelChange })} />
    ));
    const input = labelInput();
    input.focus();
    type(input, "Renamed first");
    input.blur();
    expect(onLabelChange).toHaveBeenCalledExactlyOnceWith(first!.id, "Renamed first");
    input.focus();
    type(input, "Unfinished first");
    setSelected(second!);
    expect(labelInput().value).toBe("Second");
    labelInput().blur();
    expect(onLabelChange).toHaveBeenCalledOnce();
    binding.doc.destroy();
  });

  it("commits coordinates on Enter, cancels Escape, and rejects non-finite coordinates", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-INPUT", { x: 10.5, y: 20.25 });
    const selected = listComponents(binding)[0]!;
    const onMove = vi.fn();
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel {...inspectorProps(selected, { onMove })} />
    ));
    const x = rendered.container.querySelector<HTMLInputElement>('[data-coordinate="X"]')!;
    x.focus();
    type(x, "42.75");
    press(x, "Enter");
    expect(onMove).toHaveBeenCalledExactlyOnceWith(selected.id, { x: 42.75, y: 20.25 });
    x.focus();
    type(x, "99");
    press(x, "Escape");
    expect(x.value).toBe("10.5");
    x.focus();
    type(x, "");
    press(x, "Enter");
    expect(x.value).toBe("10.5");
    expect(onMove).toHaveBeenCalledOnce();
    binding.doc.destroy();
  });

  it("keeps locked properties readable and offers an immediate way to unlock them", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 10, y: 20 }, { locked: true, label: "Protected" });
    const selected = listComponents(binding)[0]!;
    const onRotate = vi.fn();
    const onLockChange = vi.fn();
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel {...inspectorProps(selected, { onRotate, onLockChange })} />
    ));
    expect(labelInput().readOnly).toBe(true);
    const rotate = rendered.container.querySelector<HTMLButtonElement>(
      '[aria-label="Rotate 90° clockwise"]',
    )!;
    expect(rotate.disabled).toBe(true);
    rotate.click();
    expect(onRotate).not.toHaveBeenCalled();
    rendered.container.querySelector<HTMLButtonElement>("[data-props-unlock]")!.click();
    expect(onLockChange).toHaveBeenCalledExactlyOnceWith(selected.id, false);
    binding.doc.destroy();
  });

  it("makes read-only policy explicit and disables editing without blocking inspection", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-ROM4", { x: 10, y: 20 });
    const selected = listComponents(binding)[0]!;
    const onLockChange = vi.fn();
    const onOpenCode = vi.fn();
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel
        {...inspectorProps(selected, {
          readOnly: true,
          onLockChange,
          onOpenCode,
          onMemoryContentsChange: vi.fn(),
        })}
      />
    ));
    expect(rendered.container.querySelector("[data-inspector-readonly]")?.textContent).toContain(
      "Read-only",
    );
    expect(labelInput().readOnly).toBe(true);
    const lock = rendered.container.querySelector<HTMLButtonElement>("[data-props-lock]")!;
    expect(lock.disabled).toBe(true);
    lock.click();
    expect(onLockChange).not.toHaveBeenCalled();
    expect(
      rendered.container.querySelector<HTMLTextAreaElement>("[data-memory-editor]")?.readOnly,
    ).toBe(true);
    expect(
      rendered.container.querySelector<HTMLButtonElement>("[data-memory-import]")?.disabled,
    ).toBe(true);
    expect(
      rendered.container.querySelector<HTMLButtonElement>("[data-memory-export]")?.disabled,
    ).toBe(false);
    rendered.container.querySelector<HTMLButtonElement>("[data-props-open-code]")!.click();
    expect(onOpenCode).toHaveBeenCalledOnce();
    binding.doc.destroy();
  });

  it("enables only multi-selection actions that can operate on unlocked selected parts", () => {
    const binding = createCircuitDoc(createCircuitId());
    for (const x of [0, 40, 100]) placeComponent(binding, "C-NOT", { x, y: 0 });
    const parts = listComponents(binding);
    const [ids, setIds] = createSignal(parts.slice(0, 2).map((part) => String(part.id)));
    const [components, setComponents] = createSignal(parts);
    const onDistribute = vi.fn();
    const onUngroup = vi.fn();
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel
        {...inspectorProps(parts[0]!, {
          selected: null,
          selectedCount: ids().length,
          selectedIds: ids(),
          components: components(),
          onDistribute,
          onUngroup,
        })}
      />
    ));
    const button = (selector: string) =>
      rendered!.container.querySelector<HTMLButtonElement>(selector)!;
    expect(button('[data-align="left"]').disabled).toBe(false);
    expect(button("[data-group]").disabled).toBe(false);
    expect(button('[data-distribute="h"]').disabled).toBe(true);
    expect(button("[data-ungroup]").disabled).toBe(true);
    button('[data-distribute="h"]').click();
    button("[data-ungroup]").click();
    expect(onDistribute).not.toHaveBeenCalled();
    expect(onUngroup).not.toHaveBeenCalled();
    setIds(parts.map((part) => String(part.id)));
    expect(button('[data-distribute="h"]').disabled).toBe(false);
    button('[data-distribute="h"]').click();
    expect(onDistribute).toHaveBeenCalledWith("h");
    setComponents(parts.map((part, index) => ({ ...part, locked: index > 0 })));
    expect(button('[data-align="left"]').disabled).toBe(true);
    expect(button("[data-group]").disabled).toBe(true);
    expect(button('[data-distribute="h"]').disabled).toBe(true);
    setComponents(parts.map((part, index) => ({ ...part, groupId: index === 0 ? "group" : "" })));
    expect(button("[data-ungroup]").disabled).toBe(false);
    binding.doc.destroy();
  });

  it("reacts to live viewer permissions and cancels an uncommitted name before it can write", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 24, y: 48 }, { label: "Original" });
    const selected = listComponents(binding)[0]!;
    const [role, setRole] = createSignal<"owner" | "viewer" | "editor">("owner");
    const controller = createStudioCollaborationController({
      localRoomId: "inspector-reactive-permissions",
      storageKey: "inspector-reactive-room",
      credentialKey: "inspector-reactive-credential",
      awareness: new LocalAwareness(),
      getDocument: () => binding.doc,
      replaceDocument: vi.fn(),
      onState: vi.fn(),
      onRole: vi.fn(),
      onAwarenessChange: vi.fn(),
      getLocalRole: role,
    });
    const onLabelChange = vi.fn();
    rendered = renderSolid(() => (
      <InspectorPropertiesPanel
        {...inspectorProps(selected, { readOnly: !controller.canMutate(), onLabelChange })}
      />
    ));
    const input = labelInput();
    input.focus();
    type(input, "Uncommitted");
    setRole("viewer");
    expect(input.readOnly).toBe(true);
    expect(input.value).toBe("Original");
    expect(
      rendered.container.querySelector<HTMLInputElement>('[data-coordinate="X"]')?.disabled,
    ).toBe(true);
    press(input, "Enter");
    expect(onLabelChange).not.toHaveBeenCalled();
    setRole("editor");
    expect(input.readOnly).toBe(false);
    type(input, "Renamed");
    press(input, "Enter");
    expect(onLabelChange).toHaveBeenCalledExactlyOnceWith(selected.id, "Renamed");
    controller.destroy();
    binding.doc.destroy();
  });
});
