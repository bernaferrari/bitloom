import { createCircuitDoc, listComponents, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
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
    (rendered.container.querySelector('[data-code-language="verilog"]') as HTMLButtonElement).click();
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
});
