import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { SequentialCoachPanel } from "./SequentialCoachPanel";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("SequentialCoachPanel", () => {
  it("renders timing evidence and routes edge controls", () => {
    const onStepEdge = vi.fn();
    const onTick = vi.fn();
    const onOpenSupport = vi.fn();
    const onAddClock = vi.fn();
    const onDistributeClock = vi.fn();
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        locale="en"
        visible
        level={2}
        labelsRequired
        edges={["↑", "↓"]}
        timing={{
          blurb: "Q changes after the edge",
          chips: [{ id: "setup", label: "Setup", ok: true }],
        }}
        onOpenSupport={onOpenSupport}
        onAddClock={onAddClock}
        onDistributeClock={onDistributeClock}
        onStepEdge={onStepEdge}
        onTick={onTick}
      />
    ));
    expect(
      rendered.container
        .querySelector('[data-timing-chip="setup"]')
        ?.getAttribute("data-timing-chip-ok"),
    ).toBe("1");
    const setup = rendered.container.querySelector("[data-seq-setup]") as HTMLDetailsElement;
    expect(setup.open).toBe(false);
    const step = rendered.container.querySelector("[data-seq-edge-step]") as HTMLButtonElement;
    expect(step.textContent).toBe("Step clock");
    expect(step.closest("details")).toBeNull();
    const restart = rendered.container.querySelector(
      "[data-edge-wave-data-tick]",
    ) as HTMLButtonElement;
    expect(restart.textContent).toBe("Start new trace");
    expect(restart.title).toContain("without changing the clock");
    (setup.querySelector("summary") as HTMLElement).click();
    expect(setup.open).toBe(true);
    (setup.querySelector("[data-seq-add-clock]") as HTMLButtonElement).click();
    (setup.querySelector("[data-seq-clock-tree]") as HTMLButtonElement).click();
    expect(onAddClock).toHaveBeenCalledOnce();
    expect(onDistributeClock).toHaveBeenCalledOnce();
    (rendered.container.querySelector("[data-seq-edge-step]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-edge-wave-data-tick]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-seq-edge-tip-support-faq]") as HTMLButtonElement
    ).click();
    expect(onStepEdge).toHaveBeenCalledOnce();
    expect(onTick).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("testStructure");
  });
});
