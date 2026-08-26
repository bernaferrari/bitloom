import { createCircuitDoc, listComponents, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { MobileCodeSheet } from "./MobileCodeSheet";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("MobileCodeSheet", () => {
  it("routes language, copy, and close actions", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 0, y: 0 });
    const selected = listComponents(binding)[0]!;
    const onClose = vi.fn();
    const onLanguageChange = vi.fn();
    const onCopy = vi.fn();
    rendered = renderSolid(() => (
      <MobileCodeSheet
        open
        locale="en"
        selected={selected}
        language="vhdl"
        code="entity inv is end;"
        onClose={onClose}
        onLanguageChange={onLanguageChange}
        onCopy={onCopy}
      />
    ));
    (
      rendered.container.querySelector('[data-mobile-code-language="verilog"]') as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-mobile-code-copy]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-mobile-code-close]") as HTMLButtonElement).click();
    expect(onLanguageChange).toHaveBeenCalledWith("verilog");
    expect(onCopy).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("uses roving focus and linked panels for code language tabs", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 0, y: 0 });
    const selected = listComponents(binding)[0]!;
    const [language, setLanguage] = createSignal<"vhdl" | "verilog" | "starlark">("vhdl");
    rendered = renderSolid(() => (
      <MobileCodeSheet
        open
        locale="en"
        selected={selected}
        language={language()}
        code="entity inv is end;"
        onClose={vi.fn()}
        onLanguageChange={setLanguage}
        onCopy={vi.fn()}
      />
    ));

    const tabs = [
      ...rendered.container.querySelectorAll<HTMLButtonElement>("[data-mobile-code-language]"),
    ];
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
    expect(tabs[0]?.getAttribute("aria-controls")).toBe("mobile-code-panel-vhdl");
    expect(
      rendered.container.querySelector("#mobile-code-panel-vhdl")?.getAttribute("aria-labelledby"),
    ).toBe("mobile-code-tab-vhdl");

    tabs[0]?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(language()).toBe("verilog");
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);

    tabs[1]?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(language()).toBe("vhdl");
    expect(document.activeElement).toBe(tabs[0]);
  });
});
