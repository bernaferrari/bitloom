import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RenderComponent } from "@signal-foundry/renderer";
import type { LocaleId } from "../lib/i18n";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { SpatialWorkspaceChrome } from "./SpatialWorkspaceChrome";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("spatial clock controls", () => {
  function mount(hasClock: boolean, readonly = false, locale: LocaleId = "en") {
    const step = vi.fn();
    const inspect = vi.fn();
    const [pending, setPending] = createSignal(false);
    const [hasParts, setHasParts] = createSignal(true);
    const [selected, setSelected] = createSignal<RenderComponent>();
    const view = renderSolid(() => (
      <SpatialWorkspaceChrome
        locale={locale}
        mode="3d"
        simRunning={false}
        canMutate={!readonly}
        hasParts={hasParts()}
        error={false}
        originName=""
        selected={selected()}
        message=""
        placing={false}
        placeLabel=""
        onReturnTo2d={vi.fn()}
        onRunSimulation={vi.fn()}
        onFit={vi.fn()}
        onReset={vi.fn()}
        onCancelWire={vi.fn()}
        onInspect={inspect}
        onToggle={vi.fn()}
        layers={[{ id: "L0", name: "Logic", z: 0, color: "#000", visible: true }]}
        activeLayerId="L0"
        hasClock={hasClock}
        onStepClock={step}
        clockStepPending={pending()}
      />
    ));
    rendered = view;
    return { view, step, inspect, setPending, setHasParts, setSelected };
  }

  it("exposes the existing clock step only for sequential circuits and blocks duplicate pending clicks", () => {
    const { view, step, setPending } = mount(true);
    const button = view.container.querySelector<HTMLButtonElement>("[data-spatial-step-clock]")!;
    expect(button.textContent).toContain("Step clock");
    button.click();
    expect(step).toHaveBeenCalledOnce();
    setPending(true);
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    button.click();
    expect(step).toHaveBeenCalledOnce();
    setPending(false);
    button.click();
    expect(step).toHaveBeenCalledTimes(2);
  });

  it("keeps combinational circuits free of irrelevant clock controls", () => {
    const { view } = mount(false);
    expect(view.container.querySelector("[data-spatial-step-clock]")).toBeNull();
  });

  it.each(["en", "pt-BR"] as const)(
    "offers truthful readonly inspection and empty-circuit guidance in %s",
    (locale) => {
      const { view, inspect, setSelected, setHasParts } = mount(false, true, locale);
      setSelected({
        id: "input",
        typeId: "C-INPUT",
        label: "A",
        x: 0,
        y: 0,
        width: 28,
        height: 28,
      });
      const labels = [...view.container.querySelectorAll("button")].map((button) =>
        button.textContent?.trim(),
      );
      const label = locale === "en" ? "Inspect properties" : "Inspecionar propriedades";
      expect(labels).toContain(label);
      expect(labels).not.toContain(locale === "en" ? "Edit properties" : "Editar propriedades");
      expect(labels).not.toContain(locale === "en" ? "Toggle input" : "Alternar entrada");
      const button = [...view.container.querySelectorAll("button")].find(
        (button) => button.textContent?.trim() === label,
      )!;
      button.click();
      expect(inspect).toHaveBeenCalledOnce();

      setSelected(undefined);
      setHasParts(false);
      const empty = view.container.querySelector(".cs-spatial-empty")!;
      expect(empty.textContent).toContain(
        locale === "en"
          ? "This circuit is empty. You can explore this view or return to 2D."
          : "Este circuito está vazio. Você pode explorar esta vista ou voltar para 2D.",
      );
      expect(empty.textContent).not.toMatch(/Choose a part|Escolha uma peça/);
    },
  );
});
