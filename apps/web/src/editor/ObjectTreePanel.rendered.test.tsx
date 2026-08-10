import { createCircuitDoc, listComponents, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ObjectTreePanel } from "./ObjectTreePanel";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("ObjectTreePanel", () => {
  it("expands pins and supports roving keyboard selection", () => {
    const binding = createCircuitDoc(createCircuitId());
    const first = placeComponent(binding, "C-AND", { x: 10, y: 20 }, { label: "Gate A" });
    const second = placeComponent(binding, "C-NOT", { x: 80, y: 20 }, { label: "Gate B" });
    const onSelect = vi.fn();
    const [selectedIds, setSelectedIds] = createSignal<string[]>([]);
    rendered = renderSolid(() => (
      <ObjectTreePanel
        hierarchy={["Main", "Child"]}
        components={listComponents(binding)}
        wires={[]}
        nodeByCompPin={{ [`${first}.a`]: "n1" }}
        values={{ n1: "1" }}
        selectedIds={selectedIds()}
        onSelectComponent={(id) => { setSelectedIds([id]); onSelect(id); }}
      />
    ));

    const firstRow = rendered.container.querySelector(`[data-object-component="${first}"]`) as HTMLButtonElement;
    firstRow.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(rendered.container.querySelector(`[data-object-pin="${first}.a"]`)).not.toBeNull();
    firstRow.focus();
    firstRow.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement?.getAttribute("data-object-component")).toBe(second);
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onSelect).toHaveBeenCalledWith(second);
    expect(rendered.container.querySelector(`[data-object-component="${second}"]`)?.getAttribute("aria-selected")).toBe("true");
  });
});
