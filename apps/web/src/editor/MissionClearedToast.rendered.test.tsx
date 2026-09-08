import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import {
  completionTakeaway,
  completionTruth,
  MissionClearedToast,
  type MissionClearedModel,
} from "./MissionClearedToast";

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
  it("presents concise learning copy without internal board jargon", () => {
    expect(
      completionTakeaway(
        "A button should make a lamp do the opposite — watch the the board. · Y = NOT A on the board.",
      ),
    ).toBe("A button should make a lamp do the opposite.");
    expect(completionTruth("A=0 -> Y=1 · A=1 -> Y=0 · the board")).toBe("A=0 → Y=1 · A=1 → Y=0");
  });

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

  it("continues on the existing board without opening another lesson", () => {
    const onKeepReviewing = vi.fn();
    const onNextMission = vi.fn();
    rendered = renderSolid(() => (
      <MissionClearedToast
        locale="en"
        model={{
          ...model,
          nextId: null,
          offerFold: false,
          continueOnBoard: {
            label: "Repeat the pattern four times",
            hint: "Select and duplicate the circuit.",
          },
        }}
        onOpenSupport={vi.fn()}
        onFoldModule={vi.fn()}
        onNextMission={onNextMission}
        onEnterFreePlay={vi.fn()}
        onKeepReviewing={onKeepReviewing}
      />
    ));
    expect(rendered.container.querySelector("[data-next-mission]")).toBeNull();
    rendered.container.querySelector<HTMLButtonElement>("[data-play-continue-board]")!.click();
    expect(onKeepReviewing).toHaveBeenCalledOnce();
    expect(onNextMission).not.toHaveBeenCalled();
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
