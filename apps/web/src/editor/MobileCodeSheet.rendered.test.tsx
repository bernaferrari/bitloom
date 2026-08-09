import { createCircuitDoc, listComponents, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { MobileCodeSheet } from "./MobileCodeSheet";

let rendered: RenderedSolid | undefined;
afterEach(() => { rendered?.dispose(); rendered = undefined; });

describe("MobileCodeSheet", () => {
  it("routes language, copy, and close actions", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 0, y: 0 });
    const selected = listComponents(binding)[0]!;
    const onClose = vi.fn();
    const onLanguageChange = vi.fn();
    const onCopy = vi.fn();
    rendered = renderSolid(() => <MobileCodeSheet open locale="en" selected={selected} language="vhdl" code="entity inv is end;" onClose={onClose} onLanguageChange={onLanguageChange} onCopy={onCopy} />);
    (rendered.container.querySelector('[data-mobile-code-language="verilog"]') as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-mobile-code-copy]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-mobile-code-close]") as HTMLButtonElement).click();
    expect(onLanguageChange).toHaveBeenCalledWith("verilog");
    expect(onCopy).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
