import { createCircuitDoc, listComponents, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ComponentCodePanel } from "./ComponentCodePanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("ComponentCodePanel", () => {
  it("routes representation, language, copy, export, and Starlark actions", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 0, y: 0 });
    const component = listComponents(binding)[0]!;
    const onRepresentationModeChange = vi.fn();
    const onOpenSupport = vi.fn();
    const onCopy = vi.fn();
    const onLanguageChange = vi.fn();
    const onExport = vi.fn();
    const onRunStarlarkExample = vi.fn();
    rendered = renderSolid(() => (
      <ComponentCodePanel
        locale="en"
        representationMode="structured_native"
        selected={component}
        components={[component]}
        language="starlark"
        code="def build(ctx): pass"
        onRepresentationModeChange={onRepresentationModeChange}
        onOpenSupport={onOpenSupport}
        onSelectComponent={vi.fn()}
        onOpenShare={vi.fn()}
        onCopy={onCopy}
        onLanguageChange={onLanguageChange}
        onExport={onExport}
        onRunStarlarkExample={onRunStarlarkExample}
      />
    ));

    const mode = rendered.container.querySelector("select") as HTMLSelectElement;
    mode.value = "behavioral_blackbox";
    mode.dispatchEvent(new Event("change", { bubbles: true }));
    (
      rendered.container.querySelector('[data-code-language="verilog"]') as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-code-copy]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-code-export]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-code-run-inverter]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-code-run-half-adder]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-code-support-faq]") as HTMLButtonElement).click();

    expect(onRepresentationModeChange).toHaveBeenCalledWith("behavioral_blackbox");
    expect(onLanguageChange).toHaveBeenCalledWith("verilog");
    expect(onCopy).toHaveBeenCalledOnce();
    expect(onExport).toHaveBeenCalledWith("starlark");
    expect(onRunStarlarkExample).toHaveBeenCalledWith("inverter");
    expect(onRunStarlarkExample).toHaveBeenCalledWith("half_adder");
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });

  it("offers selection and share actions without a selection", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-AND", { x: 0, y: 0 });
    const component = listComponents(binding)[0]!;
    const onSelectComponent = vi.fn();
    const onOpenShare = vi.fn();
    rendered = renderSolid(() => (
      <ComponentCodePanel
        locale="en"
        representationMode="structured_native"
        selected={null}
        components={[component]}
        language="vhdl"
        code=""
        onRepresentationModeChange={vi.fn()}
        onOpenSupport={vi.fn()}
        onSelectComponent={onSelectComponent}
        onOpenShare={onOpenShare}
        onCopy={vi.fn()}
        onLanguageChange={vi.fn()}
        onExport={vi.fn()}
        onRunStarlarkExample={vi.fn()}
      />
    ));

    (rendered.container.querySelector("[data-code-select-first]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-code-open-share]") as HTMLButtonElement).click();
    expect(onSelectComponent).toHaveBeenCalledWith(component);
    expect(onOpenShare).toHaveBeenCalledOnce();
  });

  it("exposes linked language panels and moves selection with arrow, Home, and End", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 0, y: 0 });
    const component = listComponents(binding)[0]!;
    const [language, setLanguage] = createSignal<"vhdl" | "verilog" | "starlark">("vhdl");
    rendered = renderSolid(() => (
      <ComponentCodePanel
        locale="en"
        representationMode="structured_native"
        selected={component}
        components={[component]}
        language={language()}
        code="entity inv is end;"
        onRepresentationModeChange={vi.fn()}
        onOpenSupport={vi.fn()}
        onSelectComponent={vi.fn()}
        onOpenShare={vi.fn()}
        onCopy={vi.fn()}
        onLanguageChange={setLanguage}
        onExport={vi.fn()}
        onRunStarlarkExample={vi.fn()}
      />
    ));

    const tabs = [
      ...rendered.container.querySelectorAll<HTMLButtonElement>("[data-code-language]"),
    ];
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
    expect(tabs[0]?.getAttribute("aria-controls")).toBe("component-code-panel-vhdl");
    const vhdlPanel = rendered.container.querySelector<HTMLElement>("#component-code-panel-vhdl");
    expect(vhdlPanel?.getAttribute("aria-labelledby")).toBe("component-code-tab-vhdl");
    expect(vhdlPanel?.hidden).toBe(false);

    tabs[0]?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(language()).toBe("verilog");
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
    expect(
      rendered.container.querySelector<HTMLElement>("#component-code-panel-verilog")?.hidden,
    ).toBe(false);

    tabs[1]?.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(language()).toBe("starlark");
    tabs[2]?.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(language()).toBe("vhdl");
  });
});
