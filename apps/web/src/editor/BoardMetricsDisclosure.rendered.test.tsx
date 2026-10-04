import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardMetricsDisclosure } from "./BoardMetricsDisclosure";
import type { CanvasMetricsHudProps } from "./CanvasMetricsHud";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});
const metrics: CanvasMetricsHudProps = {
  locale: "en",
  cpi: null,
  liveCpi: false,
  budget: { parts: 16, gates: 11, wires: 25, area: 46, delay: 9 },
  limits: { maxDelay: 10 },
  check: null,
  empty: false,
  timedSimulation: false,
  simulationTimePs: 100,
};

describe("BoardMetricsDisclosure", () => {
  it("distinguishes passing vectors from an unmet construction requirement", () => {
    rendered = renderSolid(() => (
      <BoardMetricsDisclosure
        metrics={{
          ...metrics,
          check: { ok: false, completionBlocked: "hierarchy", passed: 16, total: 16 },
        }}
        throughput={{ locale: "en", visible: false, throughput: null }}
      />
    ));
    expect(rendered.container.querySelector("summary")?.textContent).toContain("Build requirement");
    const budget = rendered.container.querySelector("[data-budget-strip]");
    expect(budget?.textContent).toContain("Test16/16");
    expect(budget?.getAttribute("data-pass")).toBeNull();
  });

  it("exposes the budget before running without covering the board", () => {
    rendered = renderSolid(() => (
      <BoardMetricsDisclosure
        metrics={metrics}
        throughput={{ locale: "en", visible: false, throughput: null }}
      />
    ));
    const details = rendered.container.querySelector("details")!;
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")?.textContent).toBe("MetricsNot tested");
    details.querySelector("summary")!.click();
    expect(details.open).toBe(true);
    expect(details.textContent).toContain("Delay score9/10");
    expect(details.textContent).not.toContain("9µs");
    expect(details.querySelector("details")).toBeNull();
    details.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(details.querySelector("summary"));
  });

  it("reports failures without forcing open, and preserves the user's choice across updates", () => {
    const [check, setCheck] = createSignal<CanvasMetricsHudProps["check"]>({
      ok: false,
      passed: 0,
      total: 16,
    });
    const [time, setTime] = createSignal(100);
    rendered = renderSolid(() => (
      <BoardMetricsDisclosure
        metrics={{
          ...metrics,
          timedSimulation: true,
          get simulationTimePs() {
            return time();
          },
          get check() {
            return check();
          },
        }}
        throughput={{ locale: "en", visible: false, throughput: null }}
      />
    ));
    const details = rendered.container.querySelector("details")!;
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")?.textContent).toContain("Test failed");
    details.querySelector("summary")!.click();
    expect(details.textContent).toContain("Sim time100ps");
    setTime(1500);
    expect(details.open).toBe(true);
    expect(details.textContent).toContain("Sim time1.5ns");
    details.querySelector("summary")!.click();
    setCheck({ ok: true, passed: 16, total: 16 });
    setTime(1e6);
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")?.textContent).not.toContain("Test failed");
    expect(details.textContent).toContain("Sim time1µs");
  });
});
