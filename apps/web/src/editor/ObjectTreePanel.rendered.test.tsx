import {
  addWire,
  createCircuitDoc,
  listComponents,
  listWires,
  placeComponent,
} from "@signal-foundry/collab";
import { createCircuitId, type ComponentId } from "@signal-foundry/core";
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
    const onToggle = vi.fn();
    const [selectedIds, setSelectedIds] = createSignal<string[]>([]);
    const [focusRequest, setFocusRequest] = createSignal(0);
    rendered = renderSolid(() => (
      <ObjectTreePanel
        focusRequest={focusRequest()}
        locale="en"
        hierarchy={["Main", "Child"]}
        components={listComponents(binding)}
        wires={[]}
        nodeByCompPin={{ [`${first}.a`]: "n1" }}
        values={{ n1: "1" }}
        selectedIds={selectedIds()}
        selectedWireIds={[]}
        onSelectComponent={(id) => {
          setSelectedIds([id]);
          onSelect(id);
        }}
        onToggleComponent={(id) => {
          setSelectedIds((current) => [...current, id]);
          onToggle(id);
        }}
        onSelectWire={vi.fn()}
      />
    ));

    const firstRow = rendered.container.querySelector(
      `[data-object-component="${first}"]`,
    ) as HTMLButtonElement;
    setFocusRequest(1);
    expect(document.activeElement).toBe(firstRow);
    firstRow.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(rendered.container.querySelector(`[data-object-pin="${first}.a"]`)).not.toBeNull();
    const expandedFirstRow = rendered.container.querySelector(
      `[data-object-component="${first}"]`,
    ) as HTMLButtonElement;
    expandedFirstRow.focus();
    expandedFirstRow.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    expect(document.activeElement?.getAttribute("data-object-pin")).toBe(`${first}.a`);
    expect(rendered.container.querySelectorAll('[data-object-row][tabindex="0"]')).toHaveLength(1);
    for (let index = 0; index < 3; index += 1)
      document.activeElement?.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
      );
    expect(document.activeElement?.getAttribute("data-object-component")).toBe(second);
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    expect(onSelect).toHaveBeenCalledWith(second);
    expect(
      rendered.container
        .querySelector(`[data-object-component="${second}"]`)
        ?.getAttribute("aria-selected"),
    ).toBe("true");
    expect(
      rendered.container.querySelector("[data-object-tree-announcement]")?.textContent,
    ).toContain("Selected Gate B, NOT");
    rendered.container
      .querySelector(`[data-object-component="${first}"]`)
      ?.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", shiftKey: true, bubbles: true }),
      );
    expect(onToggle).toHaveBeenCalledWith(first);
    expect(
      rendered.container
        .querySelector(`[data-object-component="${first}"]`)
        ?.getAttribute("aria-selected"),
    ).toBe("true");
    expect(
      rendered.container.querySelector('[role="treegrid"]')?.getAttribute("aria-multiselectable"),
    ).toBe("true");
    expect(
      rendered.container.querySelector("[data-object-tree-announcement]")?.textContent,
    ).toContain("Added Gate A to selection");
  });

  it("roves through document nets and announces keyboard selection", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-INPUT", { x: 10, y: 20 });
    const wireId = addWire(
      binding,
      [
        { x: 38, y: 34 },
        { x: 100, y: 34 },
      ],
      { label: "data" },
    );
    const onSelectWire = vi.fn();
    const [selectedWireIds, setSelectedWireIds] = createSignal<string[]>([]);
    rendered = renderSolid(() => (
      <ObjectTreePanel
        locale="en"
        hierarchy={["Main"]}
        components={listComponents(binding)}
        wires={listWires(binding)}
        nodeByCompPin={{}}
        values={{ [wireId]: "1" }}
        selectedIds={[]}
        selectedWireIds={selectedWireIds()}
        onSelectComponent={vi.fn()}
        onSelectWire={(id) => {
          setSelectedWireIds([id]);
          onSelectWire(id);
        }}
      />
    ));
    const root = rendered.container.querySelector("[data-object-row]") as HTMLElement;
    root.focus();
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(document.activeElement?.getAttribute("data-object-net-source")).toBe("wire");
    expect(rendered.container.querySelectorAll('[data-object-row][tabindex="0"]')).toHaveLength(1);
    expect(
      rendered.container.querySelectorAll('.cs-object-tree__toggle:not([tabindex="-1"])'),
    ).toHaveLength(0);
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    expect(onSelectWire).toHaveBeenCalledWith(wireId);
    expect(
      rendered.container.querySelector("[data-object-tree-announcement]")?.textContent,
    ).toContain("Selected net data, value 1");
  });

  it("localizes structural labels and selection announcements", () => {
    const binding = createCircuitDoc(createCircuitId());
    const id = placeComponent(binding, "C-OUTPUT", { x: 10, y: 20 }, { label: "Saída" });
    rendered = renderSolid(() => (
      <ObjectTreePanel
        locale="pt-BR"
        hierarchy={["Principal"]}
        components={listComponents(binding)}
        wires={[]}
        nodeByCompPin={{ [`${id}.a`]: "resultado" }}
        values={{ resultado: "1" }}
        selectedIds={[id]}
        selectedWireIds={[]}
        onSelectComponent={vi.fn()}
        onSelectWire={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-object-tree]")?.getAttribute("aria-label")).toBe(
      "Objetos do circuito",
    );
    expect(
      rendered.container.querySelector("[data-object-tree-announcement]")?.textContent,
    ).toContain("Selecionado: Saída");
    expect(rendered.container.textContent).toContain("Redes");
  });

  it("keeps the DOM bounded while keyboard navigation addresses a 10k document", () => {
    const components = Array.from({ length: 10_000 }, (_, index) => ({
      id: `component-${index}` as ComponentId,
      typeId: "C-BUF",
      x: (index % 100) * 80,
      y: Math.floor(index / 100) * 60,
      rotation: 0 as const,
      label: `Buffer ${index}`,
    }));
    rendered = renderSolid(() => (
      <ObjectTreePanel
        locale="en"
        hierarchy={["Main"]}
        components={components}
        wires={[]}
        nodeByCompPin={{}}
        values={{}}
        selectedIds={[]}
        selectedWireIds={[]}
        onSelectComponent={vi.fn()}
        onSelectWire={vi.fn()}
      />
    ));

    expect(rendered.container.querySelectorAll("[data-object-row]").length).toBeLessThanOrEqual(20);
    const root = rendered.container.querySelector<HTMLElement>("[data-object-root]")!;
    root.focus();
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(document.activeElement?.getAttribute("data-object-component")).toBe("component-9999");
    expect(rendered.container.querySelectorAll("[data-object-row]").length).toBeLessThanOrEqual(20);
  });
});
