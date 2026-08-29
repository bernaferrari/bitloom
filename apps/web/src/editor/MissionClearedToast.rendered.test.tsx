import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { MissionClearedToast, type MissionClearedModel } from "./MissionClearedToast";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const model: MissionClearedModel = {
  title: "AND gate certified",
  nextTitle: "Build an OR gate",
  nextId: "sf.or-cover",
  nextTrack: "build",
  nextLabel: "Next mission · Build an OR gate",
  takeaway: "Both inputs must be high.",
  pathChoiceNeeded: false,
  offerFold: true,
  spineDone: false,
  tip: { missionId: "sf.and", truth: "11 -> 1", blurb: "AND requires both inputs." },
};

describe("MissionClearedToast", () => {
  it("routes folding, progression, and support actions", () => {
    const onFoldModule = vi.fn();
    const onNextMission = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <MissionClearedToast
        locale="en"
        model={model}
        onOpenSupport={onOpenSupport}
        onFoldModule={onFoldModule}
        onNextMission={onNextMission}
        onEnterFreePlay={vi.fn()}
        onKeepReviewing={vi.fn()}
      />
    ));

    expect(
      rendered.container
        .querySelector("[data-next-mission]")
        ?.getAttribute("data-next-mission-track"),
    ).toBe("build");
    (rendered.container.querySelector("[data-clear-fold-module]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-next-mission]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-clear-tip-support-faq]") as HTMLButtonElement).click();
    expect(onFoldModule).toHaveBeenCalledOnce();
    expect(onNextMission).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("progress");
  });

  it("offers free play after the final mission", () => {
    const onEnterFreePlay = vi.fn();
    rendered = renderSolid(() => (
      <MissionClearedToast
        locale="en"
        model={{ ...model, nextTitle: null, nextId: null, spineDone: true, offerFold: false }}
        onOpenSupport={vi.fn()}
        onFoldModule={vi.fn()}
        onNextMission={vi.fn()}
        onEnterFreePlay={onEnterFreePlay}
        onKeepReviewing={vi.fn()}
      />
    ));
    (rendered.container.querySelector("[data-spine-complete]") as HTMLButtonElement).click();
    expect(onEnterFreePlay).toHaveBeenCalledOnce();
  });
});
