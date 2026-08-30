import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BuildRescueToast } from "./BuildRescueToast";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BuildRescueToast", () => {
  it("presents the mission-specific bridge and routes recovery", () => {
    const onOpenPrediction = vi.fn();
    const onArmBuild = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <BuildRescueToast
        locale="en"
        visible
        missionId="sf.and"
        codeMode={false}
        wireReady
        staticReview={false}
        bossStatic={false}
        recommendedType="C-AND"
        predictionRequired
        tip={{ missionId: "sf.and", goal: "Build AND", place: "Between inputs and Y" }}
        onOpenPrediction={onOpenPrediction}
        onArmBuild={onArmBuild}
        onOpenSupport={onOpenSupport}
      />
    ));

    expect(rendered.container.querySelector("[data-build-rescue]")?.textContent).toContain("AND");
    (rendered.container.querySelector("[data-toast-lock-pred]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-build-rescue-arm]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-build-rescue-support-faq]") as HTMLButtonElement
    ).click();
    expect(onOpenPrediction).toHaveBeenCalledOnce();
    expect(onArmBuild).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledOnce();
    expect(rendered.container.querySelector("[data-build-rescue]")?.classList).toContain(
      "cs-board-ack",
    );
    expect(
      rendered.container.querySelector("[data-build-rescue] details")?.hasAttribute("open"),
    ).toBe(false);
    (rendered.container.querySelector("[data-build-rescue-dismiss]") as HTMLButtonElement).click();
    expect(rendered.container.querySelector("[data-build-rescue]")).toBeNull();
  });

  it("stays absent when no recovery is needed", () => {
    rendered = renderSolid(() => (
      <BuildRescueToast
        locale="en"
        visible={false}
        missionId={null}
        codeMode={false}
        wireReady={false}
        staticReview={false}
        bossStatic={false}
        recommendedType={null}
        predictionRequired={false}
        tip={null}
        onOpenPrediction={vi.fn()}
        onArmBuild={vi.fn()}
        onOpenSupport={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-build-rescue]")).toBeNull();
  });
});
