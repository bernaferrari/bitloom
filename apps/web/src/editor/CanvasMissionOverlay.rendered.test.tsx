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
  it("renders the localized demand line when throughputGoal is present", () => {
    rendered = renderSolid(() => (
      <CanvasMissionOverlay
        {...baseProps}
        mission={{ ...MISSIONS[0]!, throughputGoal: 4 }}
      />
    ));
    const line = rendered.container.querySelector("[data-mission-demand]");
    expect(line?.textContent).toContain("Deliver ≥ 4 items within 0.4 ns");
    // no sample yet → no delivered count
    expect(rendered.container.querySelector("[data-mission-demand-delivered]")).toBeNull();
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
});
