import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardProgressToasts, type BoardProgressToastsProps } from "./BoardProgressToasts";

const base: BoardProgressToastsProps = {
  achievement: null,
  achievementKicker: "Achievement",
  achievementSaved: "Saved",
  achievementSupport: "Achievement help",
  ghost: null,
  celebration: null,
  celebrationTruthGreen: "Truth table green",
  celebrationSupport: "Progress help",
  nextUnlock: null,
  seedRescue: null,
  tip: {
    missionId: "and",
    goal: "Build AND",
    place: "Place a gate",
    truth: "00 0",
    blurb: "Correct",
  },
  onOpenSupport: vi.fn(),
  onOpenNextLab: vi.fn(),
  onSeedMission: vi.fn(),
};
let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardProgressToasts", () => {
  it("presents a celebration and routes its actions", () => {
    const onOpenNextLab = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <BoardProgressToasts
        {...base}
        celebration={{
          fanfare: "perfect",
          kicker: "Perfect",
          title: "AND",
          budget: "2 gates",
          ghostBest: "Best: 1",
          nextLabLabel: "Next lab",
        }}
        onOpenNextLab={onOpenNextLab}
        onOpenSupport={onOpenSupport}
      />
    ));
    expect(rendered.container.textContent).toContain("Truth table green");
    (rendered.container.querySelector("[data-clear-next-lab]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-celebrate-support-faq]") as HTMLButtonElement).click();
    expect(onOpenNextLab).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("progress");
  });

  it("routes seed rescue without owning mission state", () => {
    const onSeedMission = vi.fn();
    rendered = renderSolid(() => (
      <BoardProgressToasts
        {...base}
        seedRescue={{
          kicker: "Rescue",
          title: "Empty board",
          description: "Start here",
          softlockTip: "You can recover",
          action: "Place starter",
          support: "Softlock help",
        }}
        onSeedMission={onSeedMission}
      />
    ));
    (rendered.container.querySelector("[data-seed-rescue-go]") as HTMLButtonElement).click();
    expect(onSeedMission).toHaveBeenCalledOnce();
  });
});
