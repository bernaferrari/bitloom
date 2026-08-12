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
        onAddClock={vi.fn()}
        onDistributeClock={vi.fn()}
        onStepEdge={onStepEdge}
        onTick={onTick}
      />
    ));
    expect(
      rendered.container
        .querySelector('[data-timing-chip="setup"]')
        ?.getAttribute("data-timing-chip-ok"),
    ).toBe("1");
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
