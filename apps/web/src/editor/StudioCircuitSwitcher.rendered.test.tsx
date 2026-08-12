import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioCircuitSwitcher } from "./StudioCircuitSwitcher";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("studio circuit switcher", () => {
  it("routes circuit, breadcrumb, support, and new-circuit actions", () => {
    const onSelectCircuit = vi.fn();
    const onOpenSupport = vi.fn();
    const onCreateCircuit = vi.fn();
    rendered = renderSolid(() => (
      <StudioCircuitSwitcher
        locale="en"
        circuitId="child"
        circuitName="Child"
        circuits={[
          { id: "root", name: "Main" },
          { id: "child", name: "Child" },
        ]}
        moduleStack={["root", "child"]}
        onSelectCircuit={onSelectCircuit}
        onOpenSupport={onOpenSupport}
        onCreateCircuit={onCreateCircuit}
      />
    ));
    (rendered.container.querySelector("[data-circuit-switch]") as HTMLSelectElement).value = "root";
    rendered.container
      .querySelector("[data-circuit-switch]")
      ?.dispatchEvent(new Event("change", { bubbles: true }));
    (
      rendered.container.querySelector("[data-module-tip-support-faq]") as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-module-crumb='root']") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-new-circuit]") as HTMLButtonElement).click();
    expect(onSelectCircuit).toHaveBeenNthCalledWith(1, "root");
    expect(onOpenSupport).toHaveBeenCalledWith("hierarchy");
    expect(onSelectCircuit).toHaveBeenCalledWith("root");
    expect(onCreateCircuit).toHaveBeenCalledOnce();
  });
});
