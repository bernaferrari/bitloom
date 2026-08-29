import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { MissionReadinessCard, type MissionReadinessModel } from "./MissionReadinessCard";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const model: MissionReadinessModel = {
  certDone: 3,
  certTotal: 8,
  hoursDone: 2,
  hoursLeft: 5,
  currentHours: 1,
  pathLabel: "Logic craft",
  pathHours: 7,
  pathId: "logic_only",
  readiness: 63,
  track: "build",
  difficulty: 3,
  failTrace: { row: 1, inputs: { A: "1", B: "0" }, outputs: ["Y"] },
  prerequisites: ["Boolean algebra"],
  related: [{ id: "sf.and", title: "AND gate", open: true, reason: "" }],
  sequentialTip: true,
  gateReadiness: 63,
  pathMode: {
    id: "logic_only",
    epoch: 2,
    difficulty: "standard",
    difficultyTitle: "Standard",
    title: "Logic craft",
    requirePrediction: true,
    challengeScore: 4,
  },
  mastery: [{ id: "model", title: "Model", blurb: "Build a working model", score: 0.7 }],
};

describe("MissionReadinessCard", () => {
  it("renders readiness evidence and routes mission actions", () => {
    const onOpenSupport = vi.fn();
    const onOpenRelated = vi.fn();
    const onCycleDifficulty = vi.fn();
    rendered = renderSolid(() => (
      <MissionReadinessCard
        locale="en"
        visible
        model={model}
        onOpenSupport={onOpenSupport}
        onOpenRelated={onOpenRelated}
        onRelatedLocked={vi.fn()}
        onCycleDifficulty={onCycleDifficulty}
      />
    ));

    expect(rendered.container.querySelector("[data-exam-readiness]")?.textContent).toContain("63%");
    expect(rendered.container.querySelector("[data-fail-wave]")?.textContent).toContain("Y");
    expect(
      rendered.container
        .querySelector("[data-mission-track]")
        ?.getAttribute("data-mission-track-kind"),
    ).toBe("build");
    (rendered.container.querySelector("[data-related-chip]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-studio-difficulty-cycle]") as HTMLButtonElement
    ).click();
    (
      rendered.container.querySelector("[data-exam-readiness-support-faq]") as HTMLButtonElement
    ).click();
    expect(onOpenRelated).toHaveBeenCalledWith("sf.and");
    expect(onCycleDifficulty).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("exam");
  });

  it("stays absent in compact curriculum mode", () => {
    rendered = renderSolid(() => (
      <MissionReadinessCard
        locale="en"
        visible={false}
        model={model}
        onOpenSupport={vi.fn()}
        onOpenRelated={vi.fn()}
        onRelatedLocked={vi.fn()}
        onCycleDifficulty={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-syllabus-hours]")).toBeNull();
  });
});
