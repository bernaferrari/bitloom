import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioCircuitSwitcher } from "./StudioCircuitSwitcher";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("studio circuit switcher", () => {
  for (const locale of ["en", "pt-BR"] as const) {
    it(`${locale} names chip navigation and help without internal teaching jargon`, () => {
      const onSelectCircuit = vi.fn();
      rendered = renderSolid(() => (
        <StudioCircuitSwitcher
          locale={locale}
          circuitId="child"
          circuitName="Chip 1"
          circuits={[
            { id: "root", name: "Main" },
            { id: "child", name: "Chip 1" },
          ]}
          moduleStack={["root", "child"]}
          onSelectCircuit={onSelectCircuit}
          onOpenSupport={vi.fn()}
          onCreateCircuit={vi.fn()}
        />
      ));
      const breadcrumb = rendered.container.querySelector("[data-module-breadcrumb]")!;
      const up = breadcrumb.querySelector<HTMLButtonElement>("[data-module-up]")!;
      expect(up.getAttribute("aria-label")).toBe(
        locale === "en" ? "Up · parent circuit" : "Subir · circuito pai",
      );
      expect(up.title).toContain(
        locale === "en" ? "Make Chip from selection" : "Criar chip da seleção",
      );
      expect(breadcrumb.getAttribute("title")).toBe(
        locale === "en" ? "Chip hierarchy" : "Hierarquia de chips",
      );
      expect(breadcrumb.textContent).not.toMatch(
        /Living Device|Dispositivo Vivo|\bMIT\b|black.box|fabric|guts|tecido|entranhas/i,
      );
      up.click();
      expect(onSelectCircuit).toHaveBeenCalledWith("root");
    });
  }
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
