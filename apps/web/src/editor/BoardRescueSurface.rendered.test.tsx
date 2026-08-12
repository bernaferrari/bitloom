import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardRescueSurface } from "./BoardRescueSurface";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardRescueSurface", () => {
  it("keeps the empty-board and rescue surfaces composable", () => {
    const onPlaceStarter = vi.fn();
    rendered = renderSolid(() => (
      <BoardRescueSurface
        locale="en"
        empty={{
          visible: true,
          blueprint: false,
          insideModule: false,
          onPlaceStarter,
          onLeaveModule: vi.fn(),
          onOpenSupport: vi.fn(),
          onFocusBlueprint: vi.fn(),
        }}
        progress={{
          achievement: null,
          achievementKicker: "Achievement",
          achievementSaved: "Saved",
          achievementSupport: "Support",
          ghost: null,
          celebration: null,
          celebrationTruthGreen: "Truth",
          celebrationSupport: "Support",
          nextUnlock: null,
          seedRescue: null,
          tip: null,
          onOpenSupport: vi.fn(),
          onOpenNextLab: vi.fn(),
          onSeedMission: vi.fn(),
        }}
        rescue={{
          visible: false,
          missionId: null,
          codeMode: false,
          wireReady: false,
          staticReview: false,
          bossStatic: false,
          recommendedType: null,
          predictionRequired: false,
          tip: null,
          onOpenPrediction: vi.fn(),
          onArmBuild: vi.fn(),
          onOpenSupport: vi.fn(),
        }}
      />
    ));
    (rendered.container.querySelector("[data-empty-board-title]") as HTMLElement).textContent;
    (rendered.container.querySelector("button") as HTMLButtonElement).click();
    expect(onPlaceStarter).toHaveBeenCalledOnce();
  });
});
