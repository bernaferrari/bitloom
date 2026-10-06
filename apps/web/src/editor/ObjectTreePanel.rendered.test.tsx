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
import type { GeometryCircuitLibrary } from "./document/componentGeometry";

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
    addWire(
      binding,
      [
        { x: 0, y: 0 },
        { x: 10, y: 20 },
      ],
      {
        end: { componentId: id, pinId: "a" },
      },
    );
    rendered = renderSolid(() => (
      <ObjectTreePanel
        locale="pt-BR"
        hierarchy={["Principal"]}
        components={listComponents(binding)}
        wires={listWires(binding)}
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

  it("inspects real chip and CODE interfaces while wiring survives unavailable aliases", async () => {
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
        label: "Module",
        refCircuitId: child.circuitId,
      },
    );
    const input = placeComponent(binding, "C-INPUT", { x: 0, y: 100 });
    const code = placeComponent(
      binding,
      "C-CODE",
      { x: 300, y: 100 },
      {
        code: "def check(enable) -> (ready):\n  ready = enable",
      },
    );
    const wire = addWire(
      binding,
      [
        { x: 20, y: 20 },
        { x: 40, y: 40 },
      ],
      {
        start: { componentId: input, pinId: "y" },
        end: { componentId: chip, pinId: "a" },
      },
    );
    const library: GeometryCircuitLibrary = {
      [child.circuitId]: { components: listComponents(child) },
    };
    const [aliases, setAliases] = createSignal<Record<string, string>>({});
    const [values, setValues] = createSignal<Record<string, string>>({});
    let updates = 0;
    binding.doc.on("update", () => updates++);
    rendered = renderSolid(() => (
      <ObjectTreePanel
        locale="en"
        hierarchy={["Main"]}
        components={listComponents(binding)}
        wires={listWires(binding)}
        circuitLibrary={library}
        nodeByCompPin={aliases()}
        values={values()}
        selectedIds={[chip]}
        selectedWireIds={[]}
        onSelectComponent={vi.fn()}
        onSelectWire={vi.fn()}
      />
    ));
    const partRow = (id: string) =>
      rendered!.container.querySelector<HTMLElement>(`[data-object-component="${id}"]`)!;
    partRow(chip).focus();
    partRow(chip).dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    const pinRow = (id: string) =>
      rendered!.container.querySelector<HTMLElement>(`[data-object-pin="${id}"]`)!;
    expect(
      ["a", "b", "y"].map(
        (id) => pinRow(`${chip}.${id}`).querySelector("[role=gridcell]")?.textContent,
      ),
    ).toEqual(["A", "B", "Y"]);
    expect(pinRow(`${chip}.a`).textContent).toContain("input");
    expect(pinRow(`${chip}.y`).textContent).toContain("output");
    expect(pinRow(`${chip}.a`).querySelector(`[title="Connected: ${wire}"]`)).not.toBeNull();
    expect(pinRow(`${chip}.a`).querySelector('[aria-label="Value unavailable"]')?.textContent).toBe(
      "-",
    );
    expect(pinRow(`${chip}.b`).querySelector('[title="Unconnected"]')).not.toBeNull();
    partRow(chip).dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement?.getAttribute("data-object-pin")).toBe(`${chip}.a`);
    setAliases({ [`${input}.y`]: "input-signal" });
    setValues({ "input-signal": "0" });
    await Promise.resolve();
    expect(pinRow(`${chip}.a`).querySelector('[data-logic-value="0"]')).not.toBeNull();
    expect(pinRow(`${chip}.a`).querySelector('[title="Connected: input-signal"]')).not.toBeNull();
    expect(document.activeElement?.getAttribute("data-object-pin")).toBe(`${chip}.a`);
    expect(
      rendered.container.querySelector("[data-object-tree-announcement]")?.textContent,
    ).toContain("1 connected pins");
    partRow(code).dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(pinRow(`${code}.enable`).textContent).toContain("enableinput");
    expect(pinRow(`${code}.ready`).textContent).toContain("readyoutput");
    expect(rendered.container.querySelector(`[data-object-pin="${code}.a"]`)).toBeNull();
    expect(updates).toBe(0);
    binding.doc.destroy();
    child.doc.destroy();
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
