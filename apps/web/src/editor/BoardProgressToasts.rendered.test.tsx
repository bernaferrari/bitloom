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

  it("keeps unlock teaching depth behind a deliberate Help disclosure", () => {
    rendered = renderSolid(() => (
      <BoardProgressToasts
        {...base}
        nextUnlock={{
          kicker: "Factory path unlocked",
          title: "Raise demand when you want a throughput challenge",
          support: "Help",
        }}
      />
    ));

    const unlock = rendered.container.querySelector("[data-next-unlock]") as HTMLElement;
    expect(unlock.textContent).toContain("Factory path unlocked");
    expect(unlock.textContent).toContain("Raise demand when you want a throughput challenge");
    const notice = unlock.querySelector("[data-unlock-details]") as HTMLDetailsElement;
    expect(notice.open).toBe(false);
    expect(notice.querySelector("summary")?.textContent).toBe("Factory path unlocked");
    const detail = unlock.querySelector("[data-next-unlock-tip]") as HTMLDetailsElement;
    expect(detail.open).toBe(false);
    expect(detail.querySelector("summary")?.textContent).toBe("Help");
    expect(detail.querySelector("[data-next-unlock-tip-goal]")?.textContent).toBe("Build AND");
    (unlock.querySelector(".cs-unlock-dismiss") as HTMLButtonElement).click();
    expect(rendered.container.querySelector("[data-next-unlock]")).toBeNull();
  });

  it("orders simultaneous progress states in one bounded region", () => {
    rendered = renderSolid(() => (
      <BoardProgressToasts
        {...base}
        achievement={{ id: "first", title: "First build", blurb: "Saved locally" }}
        celebration={{
          fanfare: "perfect",
          kicker: "Perfect",
          title: "AND",
          budget: "2 gates",
          ghostBest: null,
          nextLabLabel: null,
        }}
        nextUnlock={{ title: "MUX", kicker: "Unlocked", support: "Choose path" }}
        seedRescue={{
          kicker: "Rescue",
          title: "Empty board",
          description: "Start here",
          softlockTip: "You can recover",
          action: "Place starter",
          support: "Softlock help",
        }}
      />
    ));

    const regions = rendered.container.querySelectorAll('[data-board-overlay-region="progress"]');
    expect(regions).toHaveLength(1);
    const items = [...regions[0]!.querySelectorAll<HTMLElement>("[data-overlay-item]")];
    expect(items.map((item) => item.dataset.overlayItem)).toEqual([
      "achievement",
      "celebration",
      "unlock",
      "rescue",
    ]);
    expect(items.every((item) => !item.classList.contains("absolute"))).toBe(true);
    expect(items.every((item) => !item.style.top && !item.style.bottom)).toBe(true);
    expect(rendered.container.querySelector('[data-fanfare="perfect"]')).not.toBeNull();
    const stack = regions[0]!.querySelector(".cs-board-overlay-stack--progress");
    expect(stack?.getAttribute("role")).toBe("status");
    expect(regions[0]!.querySelectorAll("[role='status'], [aria-live]")).toHaveLength(1);
    expect(regions[0]!.querySelector("[role='status']")).toBe(stack);
  });
});
