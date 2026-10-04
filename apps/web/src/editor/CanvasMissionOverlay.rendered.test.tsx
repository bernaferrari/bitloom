import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { CanvasMissionOverlay, type CanvasMissionOverlayProps } from "./CanvasMissionOverlay";
import { MISSIONS } from "../lib/missions";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const baseProps: CanvasMissionOverlayProps = {
  locale: "en",
  mission: MISSIONS[0] ?? null,
  completed: false,
  predictionLocked: false,
  checkPassed: false,
  testStructureAvailable: true,
  primaryInstructionVisible: false,
  vizLens: "logic",
  activeLayerId: "L0",
  layers: [{ id: "L0", name: "Logic", visible: true, z: 0 }],
  onOpenMission: () => {},
  onNextMission: () => {},
  onTestStructure: () => {},
  onVizLensChange: () => {},
  onAskWhy: () => {},
};

describe("CanvasMissionOverlay demand goal", () => {
  it("does not offer an inert Next button for a completed exploration task", () => {
    rendered = renderSolid(() => <CanvasMissionOverlay {...baseProps} completed
      mission={{ ...MISSIONS[0]!, continuation: "explore" }} />);
    expect([...rendered.container.querySelectorAll("button")].some((button) => button.textContent?.trim() === "Next")).toBe(false);
    expect(rendered.container.querySelector(".cs-mission-pin__cleared")).not.toBeNull();
  });
  it("renders the localized demand line when throughputGoal is present", () => {
    rendered = renderSolid(() => (
      <CanvasMissionOverlay {...baseProps} mission={{ ...MISSIONS[0]!, throughputGoal: 4 }} />
    ));
    const line = rendered.container.querySelector("[data-mission-demand]");
    expect(line?.textContent).toContain("Deliver ≥ 4 items within 0.4 ns");
    // no sample yet → no delivered count
    expect(rendered.container.querySelector("[data-mission-demand-delivered]")).toBeNull();
    expect(
      rendered.container.querySelectorAll('[data-board-overlay-region="mission"]'),
    ).toHaveLength(1);
    expect(
      rendered.container.querySelectorAll('[data-board-overlay-region="canvas-meta"]'),
    ).toHaveLength(1);
  });

  it("shows the delivered count next to the goal when the sample carries it", () => {
    rendered = renderSolid(() => (
      <CanvasMissionOverlay
        {...baseProps}
        mission={{ ...MISSIONS[0]!, throughputGoal: 4 }}
        throughput={{ delivered: 2 }}
      />
    ));
    expect(
      rendered.container.querySelector("[data-mission-demand-delivered]")?.textContent,
    ).toContain("2 delivered");
  });

  it("hides the demand line when the mission has no throughputGoal", () => {
    rendered = renderSolid(() => (
      <CanvasMissionOverlay
        {...baseProps}
        mission={MISSIONS[0] && { ...MISSIONS[0], throughputGoal: undefined }}
      />
    ));
    expect(rendered.container.querySelector("[data-mission-demand]")).toBeNull();
  });

  it("keeps advanced visualization controls out of an active lesson", () => {
    rendered = renderSolid(() => <CanvasMissionOverlay {...baseProps} />);
    expect(rendered.container.querySelector(".cs-lens-disclosure")).toBeNull();
  });

  it("offers Test only when structure is ready and no other primary instruction is visible", () => {
    rendered = renderSolid(() => (
      <CanvasMissionOverlay
        {...baseProps}
        testStructureAvailable={false}
        primaryInstructionVisible={false}
      />
    ));
    expect(rendered.container.querySelector("[data-test-structure]")).toBeNull();
    rendered.dispose();

    rendered = renderSolid(() => (
      <CanvasMissionOverlay {...baseProps} testStructureAvailable primaryInstructionVisible />
    ));
    expect(rendered.container.querySelector("[data-test-structure]")).toBeNull();
    rendered.dispose();

    rendered = renderSolid(() => (
      <CanvasMissionOverlay
        {...baseProps}
        testStructureAvailable
        primaryInstructionVisible={false}
      />
    ));
    expect(rendered.container.querySelectorAll("[data-test-structure]")).toHaveLength(1);
  });
});
